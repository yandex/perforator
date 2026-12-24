package profiler

import (
	"context"
	"errors"
	"slices"
	"sync"
	"time"

	"golang.org/x/sync/semaphore"

	"github.com/yandex/perforator/library/go/core/log"
	"github.com/yandex/perforator/perforator/agent/collector/pkg/cgroups"
	"github.com/yandex/perforator/perforator/agent/collector/pkg/nativepipeline"
	"github.com/yandex/perforator/perforator/internal/unwinder"
	"github.com/yandex/perforator/perforator/pkg/linux"
)

// NativeTargetBackend serializes target publications for its pipeline.
type NativeTargetBackend struct {
	pipeline *nativepipeline.Pipeline
	profiler *Profiler
	mu       *semaphore.Weighted

	cpo      sync.Map // target ID -> *nativeProfileWrites, also read from Poll without mu
	nextID   uint64
	snapshot nativepipeline.TargetSnapshot
}

// NewNativeTargetBackend takes ownership of the already published continuous snapshot.
func NewNativeTargetBackend(pipeline *nativepipeline.Pipeline, profiler *Profiler, continuous nativepipeline.TargetSnapshot) *NativeTargetBackend {
	return &NativeTargetBackend{
		pipeline: pipeline,
		profiler: profiler,
		mu:       semaphore.NewWeighted(1),
		snapshot: continuous,
	}
}

func (b *NativeTargetBackend) targetIndex(id uint64) int {
	return slices.IndexFunc(b.snapshot.Targets, func(target nativepipeline.Target) bool { return target.ID == id })
}

func (b *NativeTargetBackend) nextSnapshot(targets []nativepipeline.Target) nativepipeline.TargetSnapshot {
	snapshot := b.snapshot
	snapshot.Targets = targets
	return snapshot
}

// Register takes ownership of the route, assigns its ID and publishes it as pending.
func (b *NativeTargetBackend) Register(ctx context.Context, target nativepipeline.Target) (*NativeTargetRegistration, error) {
	target.Kind = nativepipeline.TargetCustom
	target.Pending = true
	return b.register(ctx, target, nil)
}

func (b *NativeTargetBackend) register(ctx context.Context, target nativepipeline.Target, enable func() error) (*NativeTargetRegistration, error) {
	if err := b.mu.Acquire(ctx, 1); err != nil {
		return nil, context.Cause(ctx)
	}
	defer b.mu.Release(1)

	for {
		b.nextID++
		if b.targetIndex(b.nextID) < 0 {
			break
		}
	}
	target.ID = b.nextID
	targets := make([]nativepipeline.Target, 0, len(b.snapshot.Targets)+1)
	for _, existing := range b.snapshot.Targets {
		if target.Kind != nativepipeline.TargetCustom && existing.Kind == target.Kind && existing.Key == target.Key {
			continue
		}
		targets = append(targets, existing)
	}
	targets = append(targets, target)
	next := b.nextSnapshot(targets)
	if err := b.pipeline.ReplaceTargetsWithSource(ctx, &next, enable); err != nil {
		return nil, err
	}
	b.snapshot = next
	return &NativeTargetRegistration{backend: b, id: target.ID}, nil
}

func (b *NativeTargetBackend) replaceTargets(ctx context.Context, snapshot nativepipeline.TargetSnapshot) error {
	if err := b.pipeline.ReplaceTargets(ctx, &snapshot); err != nil {
		return err
	}
	b.snapshot = snapshot
	return nil
}

type NativeTargetRegistration struct {
	backend *NativeTargetBackend
	id      uint64
}

func (t *NativeTargetRegistration) Activate(ctx context.Context) error {
	b := t.backend
	if err := b.mu.Acquire(ctx, 1); err != nil {
		return context.Cause(ctx)
	}
	defer b.mu.Release(1)

	index := b.targetIndex(t.id)
	if index < 0 {
		return errors.New("native target has been unregistered")
	}
	if !b.snapshot.Targets[index].Pending {
		return context.Cause(ctx)
	}
	targets := slices.Clone(b.snapshot.Targets)
	targets[index].Pending = false
	// A poll can see the new target as soon as ReplaceTargets unlocks.
	b.cpo.Store(t.id, &nativeProfileWrites{})
	if err := b.replaceTargets(ctx, b.nextSnapshot(targets)); err != nil {
		b.cpo.Delete(t.id)
		return err
	}
	return nil
}

// Unregister reports whether the target was removed, even if a final profile failed to save.
func (t *NativeTargetRegistration) Unregister(ctx context.Context) (removed bool, err error) {
	writes, removed, err := t.remove(ctx)
	if writes != nil {
		err = errors.Join(err, t.backend.profiler.finishNativeProfiles(ctx, writes))
	}
	return removed, err
}

func (t *NativeTargetRegistration) remove(ctx context.Context) (*nativeProfileWrites, bool, error) {
	b := t.backend
	// Disabled sources must be retired even if the caller's storage deadline expires.
	ctx = context.WithoutCancel(ctx)
	_ = b.mu.Acquire(ctx, 1)
	defer b.mu.Release(1)

	index := b.targetIndex(t.id)
	if index < 0 {
		return nil, true, nil
	}
	targets := b.snapshot.Targets
	snapshot := b.nextSnapshot(slices.Concat(targets[:index], targets[index+1:]))
	if targets[index].Pending {
		err := b.replaceTargets(ctx, snapshot)
		return nil, err == nil, err
	}
	profiles, removed, err := b.pipeline.FinishTarget(ctx, t.id, &snapshot)
	if !removed {
		return nil, false, err
	}
	b.snapshot = snapshot
	value, _ := b.cpo.LoadAndDelete(t.id)
	writes := value.(*nativeProfileWrites)
	writes.final = profiles
	return writes, true, err
}

func (p *Profiler) continuousTarget(kind nativepipeline.TargetKind, opts []TraceOption) (nativepipeline.Target, error) {
	options := defaultTraceOptions()
	for _, opt := range opts {
		opt(options)
	}
	if options.features.EnableTopdownMetricsCollection {
		return nativepipeline.Target{}, errors.New("native pipeline does not support Topdown metrics")
	}
	if options.containerResolver != nil {
		return nativepipeline.Target{}, errors.New("native pipeline requires a pod snapshot instead of a Go container resolver")
	}
	target := nativepipeline.Target{
		Kind:                  kind,
		CreatedTimestampNanos: time.Now().UnixNano(),
		EnableSampleTime:      options.features.EnableSampleTimeCollection,
		EnableInnermostPIDNS:  options.features.EnableInnermostPidnsCollection,
	}
	for k, v := range p.enrichProfileLabels(options.profileLabels) {
		target.Labels = append(target.Labels, nativepipeline.StringLabel{Key: k, Value: v})
	}
	return target, nil
}

// Continuous targets retire on the next poll. Only CPO needs a synchronous storage result.
func (t *NativeTargetRegistration) removeContinuous(disable func() error) error {
	b := t.backend
	ctx := context.Background()
	_ = b.mu.Acquire(ctx, 1)
	defer b.mu.Release(1)
	index := b.targetIndex(t.id)
	if index < 0 {
		return nil
	}
	err := disable()
	targets := b.snapshot.Targets
	return errors.Join(err, b.replaceTargets(ctx, b.nextSnapshot(slices.Concat(targets[:index], targets[index+1:]))))
}

func (p *Profiler) traceNativeWholeSystem(opts []TraceOption) error {
	p.targetsmu.Lock()
	defer p.targetsmu.Unlock()
	if p.native.stopping {
		return ErrStopped
	}
	target, err := p.continuousTarget(nativepipeline.TargetWholeSystem, opts)
	if err != nil {
		return err
	}
	_, err = p.native.targets.register(context.Background(), target, func() error {
		return p.bpf.State().PatchConfig(func(conf *unwinder.ProfilerConfig) error {
			conf.TraceWholeSystem = true
			return nil
		})
	})
	if err != nil {
		return err
	}
	p.native.wholeSystem = true
	return nil
}

func (p *Profiler) traceNativePid(pid linux.CurrentNamespacePID, opts []TraceOption) (Closer, error) {
	p.targetsmu.Lock()
	defer p.targetsmu.Unlock()
	if p.native.stopping {
		return nil, ErrStopped
	}
	target, err := p.continuousTarget(nativepipeline.TargetProcess, opts)
	if err != nil {
		return nil, err
	}
	target.Key = uint64(pid)
	var tracked *trackedProcess
	registration, err := p.native.targets.register(context.Background(), target, func() error {
		var err error
		tracked, err = p.newTrackedProcess(pid, nil, p.bpf.State())
		return err
	})
	if err != nil {
		return nil, err
	}
	p.pids[pid] = tracked
	return &nativePidCloser{registration, tracked}, nil
}

type nativePidCloser struct {
	*NativeTargetRegistration
	process *trackedProcess
}

func (c *nativePidCloser) Close(context.Context) error {
	p := c.backend.profiler
	p.targetsmu.Lock()
	defer p.targetsmu.Unlock()
	if p.native.stopping {
		return nil
	}
	return c.removeContinuous(func() error {
		delete(p.pids, c.process.pid)
		return c.process.close()
	})
}

type nativeCgroup struct {
	*trackedCgroup
	backend      *NativeTargetBackend
	target       nativepipeline.Target
	registration *NativeTargetRegistration
}

func (p *Profiler) newNativeCgroup(conf *CgroupConfig) (cgroups.CgroupEventListener, error) {
	target, err := p.continuousTarget(nativepipeline.TargetCgroup, conf.Opts)
	if err != nil {
		return nil, err
	}
	cg, err := p.newTrackedCgroup(conf, nil, p.bpf.State(), p.log)
	if err != nil {
		return nil, err
	}
	return &nativeCgroup{trackedCgroup: cg, backend: p.native.targets, target: target}, nil
}

func (c *nativeCgroup) Open(name string, id uint64) error {
	c.target.Key = id
	registration, err := c.backend.register(context.Background(), c.target, func() error {
		return c.trackedCgroup.Open(name, id)
	})
	if err != nil {
		return err
	}
	c.registration = registration
	return nil
}

func (c *nativeCgroup) Close() {
	if c.registration == nil {
		return
	}
	if err := c.registration.removeContinuous(func() error {
		c.trackedCgroup.Close()
		return nil
	}); err != nil {
		c.l.Warn("Failed to remove native cgroup target", log.Error(err))
	}
	c.registration = nil
}
