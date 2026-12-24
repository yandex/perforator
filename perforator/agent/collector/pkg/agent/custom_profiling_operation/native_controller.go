package custom_profiling_operation

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/yandex/perforator/library/go/core/log"
	"github.com/yandex/perforator/perforator/agent/collector/pkg/agent/custom_profiling_operation/models"
	"github.com/yandex/perforator/perforator/agent/collector/pkg/nativepipeline"
	"github.com/yandex/perforator/perforator/agent/collector/pkg/profiler"
	"github.com/yandex/perforator/perforator/agent/collector/pkg/uprobe"
	cpo_internal "github.com/yandex/perforator/perforator/internal/custom_profiling_operation"
	"github.com/yandex/perforator/perforator/internal/profilingevent"
	"github.com/yandex/perforator/perforator/pkg/linux"
	"github.com/yandex/perforator/perforator/pkg/linux/perfevent"
	"github.com/yandex/perforator/perforator/pkg/profilequerylang"
	"github.com/yandex/perforator/perforator/pkg/xlog"
	cpo_proto "github.com/yandex/perforator/perforator/proto/custom_profiling_operation"
)

type nativeOperationController struct {
	l        xlog.Logger
	profiler *profiler.Profiler
	targets  *profiler.NativeTargetBackend
	id       models.OperationID
	spec     *models.OperationSpec

	uprobes    []*profiler.NativeUprobe
	perfEvents []*profiler.PerfEvent
	target     *profiler.NativeTargetRegistration
}

func newNativeOperationController(
	l xlog.Logger,
	p *profiler.Profiler,
	targets *profiler.NativeTargetBackend,
	id models.OperationID,
	spec *models.OperationSpec,
) (models.OperationController, error) {
	if err := cpo_internal.ValidateOperationSpec(spec); err != nil {
		return nil, fmt.Errorf("failed to validate spec: %w", err)
	}
	for _, feature := range spec.Features {
		if _, ok := feature.Feature.(*cpo_proto.Feature_CollectTopdownMetricsFeature); ok {
			return nil, errors.New("native CPO does not support Topdown metrics")
		}
	}
	return &nativeOperationController{l: l, profiler: p, targets: targets, id: id, spec: spec}, nil
}

func (o *nativeOperationController) Start(ctx context.Context) (err error) {
	if o.target != nil {
		return errors.New("native profiling target is already registered")
	}
	defer func() {
		if err != nil {
			err = errors.Join(err, o.Stop(ctx))
		}
	}()

	pid, err := o.targetPID()
	if err != nil {
		return err
	}
	if err := o.prepareSources(ctx, pid); err != nil {
		return err
	}
	o.target, err = o.targets.Register(ctx, o.targetSpec(pid))
	if err != nil {
		return fmt.Errorf("register native CPO target: %w", err)
	}
	for _, probe := range o.uprobes {
		if err := context.Cause(ctx); err != nil {
			return err
		}
		if err := probe.Attach(); err != nil {
			return fmt.Errorf("attach native CPO uprobe %s: %w", probe.Info().Name, err)
		}
	}
	for _, event := range o.perfEvents {
		if err := context.Cause(ctx); err != nil {
			return err
		}
		if err := event.Enable(); err != nil {
			return fmt.Errorf("enable native CPO perf event: %w", err)
		}
	}
	return o.target.Activate(ctx)
}

func (o *nativeOperationController) Stop(ctx context.Context) error {
	var resourceErrors []error
	var profilingDataErr error
	if o.target != nil {
		for _, probe := range o.uprobes {
			resourceErrors = append(resourceErrors, probe.Detach())
		}
		for _, event := range o.perfEvents {
			resourceErrors = append(resourceErrors, event.Disable())
		}
		removed, err := o.target.Unregister(ctx)
		if removed {
			o.target = nil
		}
		if err != nil {
			o.l.Error(ctx, "Failed to unregister native CPO target", log.Error(err))
			if removed {
				profilingDataErr = models.NewProfilingDataLostError(err)
			} else {
				resourceErrors = append(resourceErrors, err)
			}
		}
	}
	for _, probe := range o.uprobes {
		resourceErrors = append(resourceErrors, probe.Close())
	}
	for _, event := range o.perfEvents {
		resourceErrors = append(resourceErrors, event.Close())
	}
	o.uprobes = nil
	o.perfEvents = nil
	if err := errors.Join(resourceErrors...); err != nil {
		return errors.Join(profilingDataErr, models.NewResourceLeakError(err))
	}
	return profilingDataErr
}

func (o *nativeOperationController) targetPID() (linux.CurrentNamespacePID, error) {
	process := o.spec.Target.GetNodeProcess()
	if process == nil {
		return 0, errors.New("native CPO requires a node process target")
	}
	if process.PidNamespaceInode == 0 {
		return linux.CurrentNamespacePID(process.ProcessID), nil
	}
	pid := o.profiler.PidNamespaceIndex().ResolveCurrentNamespacePID(
		linux.NamespacedPID(process.ProcessID),
		linux.PIDNamespaceInode(process.PidNamespaceInode),
	)
	if pid == nil || *pid == 0 {
		return 0, fmt.Errorf("resolve native CPO PID %d in namespace %d", process.ProcessID, process.PidNamespaceInode)
	}
	return *pid, nil
}

func (o *nativeOperationController) targetSpec(pid linux.CurrentNamespacePID) nativepipeline.Target {
	target := nativepipeline.Target{
		Key:                   uint64(pid),
		CreatedTimestampNanos: time.Now().UnixNano(),
		StartTimestampNanos:   o.spec.TimeInterval.From.AsTime().UnixNano(),
		EndTimestampNanos:     o.spec.TimeInterval.To.AsTime().UnixNano(),
	}
	for key, value := range o.spec.ProfileLabels {
		if key != profilequerylang.CPOIDLabel {
			target.Labels = append(target.Labels, nativepipeline.StringLabel{Key: key, Value: value})
		}
	}
	target.Labels = append(target.Labels, nativepipeline.StringLabel{Key: profilequerylang.CPOIDLabel, Value: o.id})
	for _, feature := range o.spec.Features {
		switch feature.Feature.(type) {
		case *cpo_proto.Feature_CollectStackAbsoluteTimestampsFeature:
			target.EnableSampleTime = true
		case *cpo_proto.Feature_CollectInnermostPidnsFeature:
			target.EnableInnermostPIDNS = true
		case *cpo_proto.Feature_ExperimentalCollectSystemWidePerfEventSamplesFeature:
			target.CollectAllPerfEvents = true
		}
	}
	for _, event := range o.perfEvents {
		ids, typ := event.EventIDs()
		for _, id := range ids {
			target.PerfEvents = append(target.PerfEvents, nativepipeline.PerfEvent{
				ID:   uint64(id),
				Kind: typ.Name(),
				Unit: typ.Unit(),
			})
		}
	}
	for _, probe := range o.uprobes {
		info := probe.Info()
		target.Uprobes = append(target.Uprobes, nativepipeline.TargetUprobe{
			BuildID:     info.BuildID,
			Offset:      info.Offset,
			ProfileName: info.ProfileName,
			SampleKind:  info.SampleKind,
		})
	}
	return target
}

func (o *nativeOperationController) prepareSources(ctx context.Context, pid linux.CurrentNamespacePID) error {
	for _, event := range o.spec.Events {
		if err := context.Cause(ctx); err != nil {
			return err
		}
		switch settings := event.Settings.Settings.(type) {
		case *cpo_proto.EventSettings_Uprobe:
			if err := o.prepareUprobes(pid, settings); err != nil {
				return fmt.Errorf("prepare native CPO uprobes: %w", err)
			}
		case *cpo_proto.EventSettings_PerfEvent:
			if err := o.preparePerfEvent(ctx, pid, settings); err != nil {
				return fmt.Errorf("prepare native CPO perf event: %w", err)
			}
		}
	}
	return nil
}

func (o *nativeOperationController) prepareUprobes(pid linux.CurrentNamespacePID, settings *cpo_proto.EventSettings_Uprobe) error {
	paths, err := resolveUprobeBinaryPaths(pid, settings.Uprobe.BinaryLocation)
	if err != nil {
		return err
	}
	symbols := make([]string, 0, len(settings.Uprobe.ELFTarget))
	for _, target := range settings.Uprobe.ELFTarget {
		symbol, err := symbolFromELFFileLocation(target.ELFFileLocation)
		if err != nil {
			return err
		}
		symbols = append(symbols, symbol)
	}
	config := uprobe.Config{Pid: pid, OutputProfileName: buildIDString(o.id)}
	for _, path := range paths {
		config.Path = path
		probes, err := o.profiler.PrepareNativeUprobes(config, symbols)
		if err != nil {
			return fmt.Errorf("%s: %w", path, err)
		}
		o.uprobes = append(o.uprobes, probes...)
	}
	return nil
}

func (o *nativeOperationController) preparePerfEvent(ctx context.Context, pid linux.CurrentNamespacePID, settings *cpo_proto.EventSettings_PerfEvent) error {
	spec := settings.PerfEvent
	typ, ok := profilingevent.GetTypeByNameOrAlias(spec.Type).(*perfevent.Type)
	if !ok || typ == nil {
		return fmt.Errorf("unknown perf event type %s", spec.Type)
	}
	options := &perfevent.Options{Type: *typ}
	if spec.Frequency > 0 {
		options.Frequency = &spec.Frequency
	} else if spec.SampleRate > 0 {
		options.SampleRate = &spec.SampleRate
	} else {
		return errors.New("neither Frequency nor SampleRate is set for perf event")
	}
	target := &perfevent.Target{}
	if pid != 0 {
		processID := int(pid)
		target.ProcessID = &processID
	}
	event, err := o.profiler.PerfEventManager().Open(target, options)
	if err != nil {
		return err
	}
	o.perfEvents = append(o.perfEvents, event)
	return event.Attach(ctx)
}
