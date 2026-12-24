package profiler

import (
	"context"
	"errors"
	"sync"
	"time"

	"golang.org/x/sync/errgroup"

	"github.com/yandex/perforator/library/go/core/log"
	"github.com/yandex/perforator/perforator/agent/collector/pkg/deploysystem"
	"github.com/yandex/perforator/perforator/agent/collector/pkg/nativepipeline"
	"github.com/yandex/perforator/perforator/pkg/xlog"
)

const nativeDrainTimeout = 30 * time.Second

type nativeBackend struct {
	state         *nativepipeline.State
	pipeline      *nativepipeline.Pipeline
	targets       *NativeTargetBackend
	probes        []*NativeUprobe
	wholeSystem   bool
	updates       chan struct{}
	cgroupsMu     sync.Mutex
	cgroupVersion uint64
	eventVersion  uint64
	workloads     []nativepipeline.Workload
	readerDone    chan struct{}
	stopping      bool // Read under debugmu or targetsmu, written under both.
	requestStop   context.CancelFunc
	done          chan struct{}
	stopErr       error
}

func (p *Profiler) NativeTargets() *NativeTargetBackend {
	if p.native == nil {
		return nil
	}
	return p.native.targets
}

func (p *Profiler) initializeNative(ctx context.Context) error {
	n := p.native
	symbols := p.kallsyms.Snapshot()
	kernel := make([]nativepipeline.KernelSymbol, len(symbols))
	for i, symbol := range symbols {
		kernel[i] = nativepipeline.KernelSymbol(symbol)
	}
	if err := n.state.ReplaceKernelSymbols(kernel); err != nil {
		return err
	}
	p.kallsyms = nil

	if err := p.publishCgroups(); err != nil {
		return err
	}
	if err := p.publishPerfEvents(); err != nil {
		return err
	}
	resolver := &nativeRuntimeResolver{
		python:            p.pythonRegistry,
		php:               p.phpProcessor,
		lua:               p.luaProcessor,
		jvm:               p.jvmRegistry,
		log:               xlog.Wrap(p.log),
		disableJVMMethods: p.conf.JVM.DisableInterpretedMethodSymbolization,
	}
	if p.jvmRegistry != nil {
		resolver.jit = append(resolver.jit, p.jvmRegistry)
	}
	if p.perfmap != nil {
		resolver.jit = append(resolver.jit, p.perfmap)
	}
	config := nativepipeline.PipelineConfig{
		SamplesMapFD:         p.bpf.SamplesMapFD(),
		PerfBufferPerCPUSize: *p.conf.SampleConsumer.PerfBufferPerCPUSize,
		PerfBufferWatermark:  *p.conf.SampleConsumer.PerfBufferWatermark,
		FlushInterval:        p.conf.Egress.Interval,
		DrainTimeout:         nativeDrainTimeout,
		TraceWallTime:        *p.conf.BPF.TraceWallTime,
		TraceLBR:             *p.conf.BPF.TraceLBR,
		TraceSignals:         *p.conf.BPF.TraceSignals,
		EmitSampleTimestamps: p.conf.FeatureFlagsConfig.EnablePerSampleTimestamps,
	}
	pipeline, err := nativepipeline.NewPipeline(n.state, config, p, resolver)
	if err != nil {
		return err
	}
	n.pipeline = pipeline
	var initial nativepipeline.TargetSnapshot
	for _, conf := range p.configuredUprobes() {
		probes, err := p.PrepareNativeUprobes(conf, []string{conf.Symbol})
		if err != nil {
			return err
		}
		n.probes = append(n.probes, probes...)
	}
	for _, probe := range n.probes {
		info := probe.Info()
		initial.BaseUprobes = append(initial.BaseUprobes, nativepipeline.TargetUprobe{
			BuildID: info.BuildID, Offset: info.Offset, ProfileName: info.ProfileName, SampleKind: info.SampleKind,
		})
	}
	if err := pipeline.ReplaceTargets(ctx, &initial); err != nil {
		return err
	}
	n.targets = NewNativeTargetBackend(pipeline, p, initial)
	return nil
}

// PublishPods runs after validation of a complete pod discovery snapshot.
func (b *NativeTargetBackend) PublishPods(pods []deploysystem.Pod) error {
	var workloads []nativepipeline.Workload
	for _, pod := range pods {
		for _, container := range pod.Containers {
			if container.CgroupBaseName == "" {
				continue
			}
			workloads = append(workloads, nativepipeline.Workload{
				ParentPath:     string(pod.CgroupPath),
				CgroupBaseName: container.CgroupBaseName,
				ServiceName:    pod.ServiceName,
				ContainerName:  container.Name,
			})
		}
	}
	n := b.profiler.native
	n.cgroupsMu.Lock()
	defer n.cgroupsMu.Unlock()
	return b.profiler.publishCgroupsLocked(workloads)
}

func (p *Profiler) publishCgroups() error {
	p.native.cgroupsMu.Lock()
	defer p.native.cgroupsMu.Unlock()
	return p.publishCgroupsLocked(p.native.workloads)
}

func (p *Profiler) publishCgroupsLocked(workloads []nativepipeline.Workload) error {
	n := p.native
	names := p.cgroups.SnapshotNames()
	snapshot := nativepipeline.CgroupSnapshot{
		Version:   n.cgroupVersion + 1,
		Names:     make([]nativepipeline.CgroupName, len(names)),
		Workloads: workloads,
	}
	for i, name := range names {
		snapshot.Names[i] = nativepipeline.CgroupName(name)
	}
	if err := n.state.ReplaceCgroups(&snapshot); err != nil {
		return err
	}
	n.cgroupVersion = snapshot.Version
	n.workloads = workloads
	return nil
}

func (p *Profiler) runNativeMetrics() error {
	samples := p.reg.WithPrefix("bpf").WithPrefix("perfbuf").WithPrefix("Samples").CounterVec("samples.count", []string{"status"})
	collected := samples.With(map[string]string{"status": "collected"})
	malformed := samples.With(map[string]string{"status": "malformed"})
	lost := samples.With(map[string]string{"status": "lost"})
	duration := p.reg.Counter("sample_duration.nsec")
	failures := p.reg.Counter("profiles.build_failures.count")
	clockErrors := p.reg.Counter("clock.delta_update_errors.count")
	var prev nativepipeline.PipelineStats
	update := func() {
		stats, err := p.native.pipeline.Stats()
		if err != nil {
			p.log.Warn("Failed to collect native sample metrics", log.Error(err))
			return
		}
		collected.Add(int64(stats.SampleRecordsParsed - prev.SampleRecordsParsed))
		malformed.Add(int64(stats.SamplesMalformed - prev.SamplesMalformed))
		lost.Add(int64(stats.SamplesLost - prev.SamplesLost))
		duration.Add(int64(stats.BPFRuntimeNanos - prev.BPFRuntimeNanos))
		failures.Add(int64(stats.ProfileBuildFailures - prev.ProfileBuildFailures))
		clockErrors.Add(int64(stats.ClockUpdateErrors - prev.ClockUpdateErrors))
		p.metrics.sampleProcessingCount.Add(int64(stats.SampleProcessingCount - prev.SampleProcessingCount))
		p.metrics.sampleProcessingLatencySum.Add(int64(stats.SampleProcessingLatencyMillisSum - prev.SampleProcessingLatencyMillisSum))
		p.metrics.unresolvedPerfEventsForSamples.Add(int64(stats.UnresolvedPerfEvents - prev.UnresolvedPerfEvents))
		p.metrics.mappingsHit.Add(int64(stats.MappingHits - prev.MappingHits))
		p.metrics.mappingsMiss.Add(int64(stats.MappingMisses - prev.MappingMisses))
		p.metrics.cgroupHits.Add(int64(stats.CgroupHits - prev.CgroupHits))
		p.metrics.cgroupMisses.Add(int64(stats.CgroupMisses - prev.CgroupMisses))
		formatted := stats.TLSValuesFormatted - prev.TLSValuesFormatted
		unresolved := stats.TLSResolveErrors - prev.TLSResolveErrors
		p.metrics.resolveTLSErrors.Add(int64(unresolved))
		p.metrics.resolveTLSSuccess.Add(int64(formatted - unresolved))
		p.metrics.recordedTLSVarsFromSamples.Add(int64(formatted))
		p.metrics.recordedTLSBytes.Add(int64(stats.TLSFormattedBytes - prev.TLSFormattedBytes))
		prev = stats
	}
	ticker := time.NewTicker(time.Second)
	defer ticker.Stop()
	for {
		select {
		case <-p.native.readerDone:
			update()
			return nil
		case <-ticker.C:
			update()
		}
	}
}

func (p *Profiler) runNativeUpdates(ctx context.Context) error {
	for {
		select {
		case <-ctx.Done():
			return ctx.Err()
		case <-p.native.updates:
			if err := p.publishCgroups(); err != nil {
				return err
			}
		}
	}
}

func (n *nativeBackend) close() error {
	var err error
	for _, probe := range n.probes {
		err = errors.Join(err, probe.Close())
	}
	return errors.Join(err, n.pipeline.Close(), n.state.Close())
}

func (p *Profiler) publishPerfEvents() error {
	n := p.native
	n.eventVersion++
	events := nativepipeline.PerfEventSnapshot{Version: n.eventVersion}
	for _, bundle := range p.events {
		ids, typ := bundle.EventIDs()
		for _, id := range ids {
			events.Events = append(events.Events, nativepipeline.PerfEvent{ID: uint64(id), Kind: typ.Name(), Unit: typ.Unit()})
		}
	}
	return n.state.ReplacePerfEvents(&events)
}

func (p *Profiler) startNative(parent context.Context) error {
	if err := parent.Err(); err != nil {
		return err
	}
	n := p.native
	for _, probe := range n.probes {
		if err := probe.Attach(); err != nil {
			return errors.Join(err, p.stopNativeSources())
		}
	}
	if err := p.enablePerfEvents(); err != nil {
		return errors.Join(err, p.stopNativeSources())
	}

	workers := context.WithoutCancel(parent)
	workers, p.shutdownCancel = context.WithCancelCause(workers)
	p.wg, workers = errgroup.WithContext(workers)
	p.startWorkers(workers)

	stop, requestStop := context.WithCancel(parent)
	n.requestStop = requestStop
	n.done = make(chan struct{})
	go p.runNative(stop, workers)
	return nil
}

// One owner drains the reader and sender for Stop, Close and parent cancellation.
func (p *Profiler) runNative(stop, workers context.Context) {
	n := p.native
	defer close(n.done)
	defer n.requestStop()

	reader, cancelReader := context.WithCancelCause(workers)
	n.readerDone = make(chan struct{})
	var drainErr error
	p.wg.Go(func() error {
		defer close(n.readerDone)
		err := n.pipeline.Run(reader)
		if context.Cause(reader) == nativepipeline.ErrStopped {
			// A drain error must not cancel the sender before its last writes.
			drainErr = err
			return nil
		}
		return p.handleWorkerError(workers, err, "native sample reader")
	})
	p.wg.Go(p.runNativeMetrics)
	p.wg.Go(func() error {
		return p.handleWorkerError(workers, p.runNativeUpdates(workers), "native cgroup publisher")
	})

	select {
	case <-stop.Done():
	case <-workers.Done():
	}
	err := p.drainNative(cancelReader)
	p.shutdownCancel(ErrStopped)
	workerErr := p.wg.Wait()
	n.stopErr = errors.Join(err, workerErr, drainErr)
}

func (p *Profiler) stopNativeSources() error {
	p.debugmu.Lock()
	defer p.debugmu.Unlock()
	p.targetsmu.Lock()
	p.native.stopping = true
	p.targetsmu.Unlock()
	var err error
	for _, bundle := range p.events {
		err = errors.Join(err, bundle.Disable())
	}
	return errors.Join(err, p.detachNativeUprobesLocked(), p.bpf.UnlinkPrograms())
}

func (p *Profiler) drainNative(cancelReader context.CancelCauseFunc) error {
	ctx, cancel := context.WithTimeout(context.Background(), nativeDrainTimeout)
	defer cancel()
	err := p.stopNativeSources()
	cancelReader(nativepipeline.ErrStopped)
	select {
	case <-p.native.readerDone:
	case <-ctx.Done():
		err = errors.Join(err, ctx.Err())
	}
	return errors.Join(err, p.profileUploaderShutdown.Stop(ctx), p.ebpfMetricsShutdown.Stop(ctx))
}

func (p *Profiler) stopNative(ctx context.Context) error {
	n := p.native
	if n.done == nil {
		return nil
	}
	select {
	case <-n.done:
		return n.stopErr
	default:
		n.requestStop()
	}
	select {
	case <-n.done:
		return n.stopErr
	case <-ctx.Done():
		return ctx.Err()
	}
}

func (p *Profiler) closeNative() error {
	// The pipeline and BPF resources must outlive all workers, even after a Stop timeout.
	err := errors.Join(p.stopNative(context.Background()), p.native.close())
	for _, event := range p.events {
		err = errors.Join(err, event.Close())
	}
	if p.bpf != nil {
		err = errors.Join(err, p.bpf.Close())
	}
	return err
}
