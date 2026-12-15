package profiler

import (
	"context"
	"errors"
	"slices"

	"golang.org/x/sync/semaphore"

	"github.com/yandex/perforator/perforator/agent/collector/pkg/nativepipeline"
)

// NativeTargetBackend owns CPO target publications for its pipeline.
type NativeTargetBackend struct {
	pipeline *nativepipeline.Pipeline
	profiler *Profiler
	mu       *semaphore.Weighted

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
	target.Kind = nativepipeline.TargetCustom
	target.Pending = true
	targets := slices.Concat(b.snapshot.Targets, []nativepipeline.Target{target})
	if err := b.replaceTargets(ctx, b.nextSnapshot(targets)); err != nil {
		return nil, err
	}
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
	return b.replaceTargets(ctx, b.nextSnapshot(targets))
}

// Unregister reports whether the target was removed, even if a final profile failed to save.
func (t *NativeTargetRegistration) Unregister(ctx context.Context) (removed bool, err error) {
	profiles, removed, err := t.remove(ctx)
	for _, profile := range profiles {
		err = errors.Join(err, t.backend.profiler.storeFinalNativeProfile(ctx, profile))
	}
	return removed, err
}

func (t *NativeTargetRegistration) remove(ctx context.Context) ([]nativepipeline.CompletedProfile, bool, error) {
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
	if removed {
		b.snapshot = snapshot
	}
	return profiles, removed, err
}
