package podtracker

import (
	"context"
	"errors"
	"testing"
	"testing/synctest"
	"time"

	"github.com/stretchr/testify/require"

	"github.com/yandex/perforator/library/go/core/log/nop"
	metricsnop "github.com/yandex/perforator/library/go/core/metrics/nop"
	"github.com/yandex/perforator/perforator/agent/collector/pkg/config"
	"github.com/yandex/perforator/perforator/agent/collector/pkg/deploysystem"
	"github.com/yandex/perforator/perforator/agent/collector/pkg/profiler"
)

type fakePodSource struct {
	snapshot func(context.Context) (deploysystem.Snapshot, error)
}

func (s *fakePodSource) Snapshot(ctx context.Context) (deploysystem.Snapshot, error) {
	return s.snapshot(ctx)
}

type fakePodTargets struct {
	configs []*profiler.CgroupConfig
	calls   int
	err     error
}

func (f *fakePodTargets) TraceCgroups(configs []*profiler.CgroupConfig) error {
	f.calls++
	f.configs = configs
	return f.err
}

func TestPodRefreshPreservesLastSuccessfulSnapshot(t *testing.T) {
	snapshot := deploysystem.Snapshot{Host: "node", ObservedAt: time.Now(), Pods: []deploysystem.Pod{
		{Name: "a", CgroupPath: "pods/a", Metadata: map[string]string{"service": "app"}},
		{Name: "b", CgroupPath: "pods/b", Metadata: map[string]string{"host": "override"}},
	}}
	var sourceErr error
	source := &fakePodSource{snapshot: func(context.Context) (deploysystem.Snapshot, error) { return snapshot, sourceErr }}
	targets := &fakePodTargets{}
	tracker := New(&nop.Logger{}, metricsnop.Registry{}, source, targets, nil, nil)
	require.NoError(t, tracker.refresh(context.Background()))
	require.Len(t, targets.configs, 2)
	require.Equal(t, "pods/a", targets.configs[0].Name)
	require.NotContains(t, snapshot.Pods[0].Metadata, "host")
	a, err := tracker.cache.FindPodsByName("a")
	require.NoError(t, err)
	require.Len(t, a, 1)
	require.NotContains(t, a[0].Metadata, "host")
	b, err := tracker.cache.FindPodsByName("b")
	require.NoError(t, err)
	require.Len(t, b, 1)
	require.Equal(t, "override", b[0].Metadata["host"])
	sourceErr = errors.New("unavailable")
	require.ErrorIs(t, tracker.refresh(context.Background()), sourceErr)
	sourceErr = nil
	snapshot.Pods[1].CgroupPath = snapshot.Pods[0].CgroupPath
	require.Error(t, tracker.refresh(context.Background()))
	require.Equal(t, 1, targets.calls)
	b, err = tracker.cache.FindPodsByName("b")
	require.NoError(t, err)
	require.Len(t, b, 1)
	snapshot = deploysystem.Snapshot{ObservedAt: time.Now()}
	require.NoError(t, tracker.refresh(context.Background()))
	require.Empty(t, targets.configs)
	a, err = tracker.cache.FindPodsByName("a")
	require.NoError(t, err)
	require.Empty(t, a)
	targets.err = errors.New("target update failed")
	require.ErrorIs(t, tracker.refresh(context.Background()), targets.err)
	targets.err = nil
	require.NoError(t, tracker.refresh(context.Background()))
}

func TestPodOptionsSelectBothLookupAndContinuousTargets(t *testing.T) {
	snapshot := deploysystem.Snapshot{ObservedAt: time.Now(), Pods: []deploysystem.Pod{
		{Name: "allow-a", CgroupPath: "pods/a", Metadata: map[string]string{"pod": "name-denied"}},
		{Name: "allow-b", CgroupPath: "pods/b"},
		{Name: "allow-denied", CgroupPath: "pods/c", Metadata: map[string]string{"pod": "allow-name"}},
		{Name: "other", CgroupPath: "pods/d", Metadata: map[string]string{"pod": "allow-name"}},
	}}
	source := &fakePodSource{snapshot: func(context.Context) (deploysystem.Snapshot, error) { return snapshot, nil }}
	targets := &fakePodTargets{}
	options := config.PodProfileOptions{
		DenyList:  []config.DenyListEntry{{Pattern: "denied$"}},
		AllowList: []config.AllowListEntry{{Pattern: "^allow-"}},
	}
	tracker := New(&nop.Logger{}, metricsnop.Registry{}, source, targets, &config.PodsDeploySystemConfig{PodOptions: &options, Labels: map[string]string{"pod": "override"}}, nil)
	require.NoError(t, tracker.refresh(context.Background()))
	require.Len(t, targets.configs, 2)
	require.Equal(t, "pods/a", targets.configs[0].Name)
	require.Equal(t, "pods/b", targets.configs[1].Name)
	for _, name := range []string{"allow-a", "allow-b"} {
		pods, err := tracker.cache.FindPodsByName(name)
		require.NoError(t, err)
		require.Len(t, pods, 1)
	}
	for _, name := range []string{"allow-denied", "other"} {
		pods, err := tracker.cache.FindPodsByName(name)
		require.NoError(t, err)
		require.Empty(t, pods)
	}
	// A successful refresh in which every pod is excluded clears old targets and lookups.
	snapshot.Pods = snapshot.Pods[2:]
	require.NoError(t, tracker.refresh(context.Background()))
	require.Empty(t, targets.configs)
	pods, err := tracker.cache.FindPodsByName("allow-a")
	require.NoError(t, err)
	require.Empty(t, pods)
}

func TestPodTrackerPolling(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		start := time.Now()
		var calls []time.Time
		source := snapshotSourceFunc(func(context.Context) (deploysystem.Snapshot, error) {
			calls = append(calls, time.Now())
			time.Sleep(time.Second)
			if len(calls) == 1 {
				return deploysystem.Snapshot{}, errors.New("temporary")
			}
			return deploysystem.Snapshot{ObservedAt: time.Now()}, nil
		})
		targets := &fakePodTargets{}
		cfg := &config.PodsDeploySystemConfig{UpdateCgroupsPeriod: 10 * time.Second}
		tracker := New(&nop.Logger{}, metricsnop.Registry{}, source, targets, cfg, nil)
		ctx, cancel := context.WithTimeout(t.Context(), 25*time.Second)
		defer cancel()
		require.ErrorIs(t, tracker.Run(ctx), context.DeadlineExceeded)
		require.Equal(t, []time.Time{start, start.Add(11 * time.Second), start.Add(22 * time.Second)}, calls)
		require.Equal(t, 2, targets.calls)
		require.Equal(t, 25*time.Second, time.Since(start))
	})
}

func TestPodTrackerCancelsSnapshot(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		source := snapshotSourceFunc(func(ctx context.Context) (deploysystem.Snapshot, error) {
			<-ctx.Done()
			return deploysystem.Snapshot{}, ctx.Err()
		})
		tracker := New(&nop.Logger{}, metricsnop.Registry{}, source, &fakePodTargets{}, nil, nil)
		ctx, cancel := context.WithTimeout(t.Context(), time.Second)
		defer cancel()
		require.ErrorIs(t, tracker.Run(ctx), context.DeadlineExceeded)
	})
}

func TestPodProfileLabels(t *testing.T) {
	sourceLabels := map[string]string{"service": "from-source", "extra": "value"}
	labels := podProfileLabels("node", map[string]string{"cpu": "model", "service": "fallback"}, sourceLabels, map[string]string{"service": "configured"})
	require.Equal(t, map[string]string{"host": "node", "cpu": "model", "service": "configured", "extra": "value"}, labels)
	require.Equal(t, "from-source", sourceLabels["service"])
}
