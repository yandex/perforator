package profiler

import (
	"testing"
	"time"

	"github.com/stretchr/testify/require"

	"github.com/yandex/perforator/library/go/core/metrics/nop"
	"github.com/yandex/perforator/perforator/agent/collector/pkg/config"
	"github.com/yandex/perforator/perforator/agent/collector/pkg/deploysystem"
	"github.com/yandex/perforator/perforator/agent/collector/pkg/profile"
	"github.com/yandex/perforator/perforator/internal/unwinder"
	"github.com/yandex/perforator/perforator/pkg/linux/clock"
	"github.com/yandex/perforator/perforator/pkg/xlog"
)

func TestEnvWhitelist(t *testing.T) {
	parsed := unwinder.NewRecordSampleParsed()
	l := xlog.ForTest(t)
	clockConverter, _ := clock.NewMonotonicClockConverter(l.Logger(), nop.Registry{})
	sampleConsumer := newOneShotSampleConsumer(
		&Profiler{
			envWhitelist: map[string]struct{}{
				"key1": {},
				"key2": {},
			},
			clockConverter: clockConverter,
		},
		DefaultSampleConsumerFeatures(),
		nil,
		&guardedProfileBuilder{multiProfileBuilder: newMultiProfileBuilder(nil, "")},
		nil,
		parsed,
	)

	processEnvs := map[string]string{"secret1": "value1", "key1": "value1"}
	sampleConsumer.doCollectEnvironment(processEnvs)

	builder := sampleConsumer.initBuilderMinimal("cpu", []profile.SampleType{{Kind: "cpu", Unit: "cycles"}})
	sampleConsumer.collectEnvironmentInto(builder)
	// Mark sample as nonzero to prevent compaction.
	builder.AddValue(1)
	// Add a dummy location to prevent sample being skipped in Finish.
	builder.AddNativeLocation(1).Finish()
	builder.Finish()

	profile := sampleConsumer.profileBuilder.RestartProfiles()
	require.NotEmpty(t, profile.Profiles)

	firstProfile, err := profile.Profiles[0].ParsePprof()
	require.NoError(t, err)

	require.Equal(t, 1, len(firstProfile.Sample))
	writtenSample := firstProfile.Sample[0]
	require.Equal(t, 1, len(writtenSample.Label))
	require.Equal(t, map[string][]string{"env:key1": {"value1"}}, writtenSample.Label)
}

func TestNoEmptySamples(t *testing.T) {
	parsed := unwinder.NewRecordSampleParsed()
	l := xlog.ForTest(t)
	clockConverter, _ := clock.NewMonotonicClockConverter(l.Logger(), nop.Registry{})
	sampleConsumer := newOneShotSampleConsumer(
		&Profiler{
			envWhitelist: map[string]struct{}{
				"key1": {},
				"key2": {},
			},
			clockConverter: clockConverter,
		},
		DefaultSampleConsumerFeatures(),
		nil,
		&guardedProfileBuilder{multiProfileBuilder: newMultiProfileBuilder(nil, "")},
		nil,
		parsed,
	)

	builder := sampleConsumer.initBuilderMinimal("cpu", []profile.SampleType{{Kind: "cpu", Unit: "cycles"}})
	// Mark sample as nonzero to prevent compaction.
	builder.AddValue(1)
	// No locations in builder -> sample shouldn't be added into profile.
	builder.Finish()

	profile := sampleConsumer.profileBuilder.RestartProfiles()
	require.Equal(t, 1, len(profile.Profiles))

	firstProfile, err := profile.Profiles[0].ParsePprof()
	require.NoError(t, err)
	require.Equal(t, 0, len(firstProfile.Sample))
}

func TestResolveWorkloadPath(t *testing.T) {
	resolver := deploysystem.NewResolver(nop.Registry{})
	require.NoError(t, resolver.Publish(deploysystem.Snapshot{ObservedAt: time.Now(), Pods: []deploysystem.Pod{
		{CgroupPath: "pods/a", ServiceName: "api", Containers: []deploysystem.Container{{CgroupBaseName: "container-id", Name: "app"}}},
		{CgroupPath: "pods/b", ServiceName: "web", Containers: []deploysystem.Container{{CgroupBaseName: "container-id", Name: "sidecar"}}},
	}}))
	path := []string{"container-id", "workers"}
	require.Equal(t, []string{"api", "app", "workers"}, resolveWorkloadPath("/pods/a", path, resolver))
	require.Equal(t, []string{"web", "sidecar", "workers"}, resolveWorkloadPath("pods/b", path, resolver))
	require.Equal(t, []string{"container-id", "workers"}, path)
	require.Equal(t, path, resolveWorkloadPath("pods/a", path, nil))
	require.Equal(t, path, resolveWorkloadPath("pods/other", path, resolver))
	require.Equal(t, path, resolveWorkloadPath("", path, resolver))
	unknown := []string{"unknown", "container-id"}
	require.Equal(t, unknown, resolveWorkloadPath("pods/a", unknown, resolver))
	require.Empty(t, resolveWorkloadPath("pods/a", nil, resolver))
}

func TestTargetContainerResolverFollowsPodAcrossSnapshots(t *testing.T) {
	cache := deploysystem.NewResolver(nop.Registry{})
	snapshot := deploysystem.Snapshot{ObservedAt: time.Now(), Pods: []deploysystem.Pod{
		{CgroupPath: "pods/a", ServiceName: "api", Containers: []deploysystem.Container{{CgroupBaseName: "old", Name: "app"}}},
		{CgroupPath: "pods/b", ServiceName: "web", Containers: []deploysystem.Container{{CgroupBaseName: "old", Name: "sidecar"}}},
	}}
	require.NoError(t, cache.Publish(snapshot))
	p := &Profiler{uprobeRegistry: &uprobeRegistry{}}
	consumer, err := p.makeSimpleSampleConsumer(WithTargetContainerResolver(cache.ContainersForPod("pods/a")))
	require.NoError(t, err)
	resolver := consumer.containerResolver
	require.Equal(t, []string{"api", "app"}, resolveWorkloadPath("pods/a", []string{"old"}, resolver))
	require.Equal(t, []string{"old"}, resolveWorkloadPath("pods/b", []string{"old"}, resolver))

	snapshot.Pods[0].Containers[0].CgroupBaseName = "new"
	require.NoError(t, cache.Publish(snapshot))
	require.Equal(t, []string{"old"}, resolveWorkloadPath("pods/a", []string{"old"}, resolver))
	require.Equal(t, []string{"api", "app", "child"}, resolveWorkloadPath("pods/a", []string{"new", "child"}, resolver))

	snapshot.Pods = snapshot.Pods[1:]
	require.NoError(t, cache.Publish(snapshot))
	require.Equal(t, []string{"new"}, resolveWorkloadPath("pods/a", []string{"new"}, resolver))
}

func TestNewProfilerRejectsPodDiscovery(t *testing.T) {
	_, err := NewProfiler(&config.Config{
		PodsDeploySystemConfigDeprecated: &config.PodsDeploySystemConfig{DeploySystem: "k8s"},
	}, xlog.ForTest(t).Logger(), nop.Registry{})
	require.EqualError(t, err, "pods_deploy_system requires agent.NewPerforatorAgent")
}
