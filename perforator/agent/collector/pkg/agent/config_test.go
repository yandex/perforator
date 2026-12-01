package agent

import (
	"context"
	"testing"
	"time"

	"github.com/stretchr/testify/require"
	"gopkg.in/yaml.v3"

	"github.com/yandex/perforator/perforator/agent/collector/pkg/config"
	"github.com/yandex/perforator/perforator/agent/collector/pkg/deploysystem"
	"github.com/yandex/perforator/perforator/pkg/xlog"
)

type fakePodSource struct{}

func (*fakePodSource) Snapshot(context.Context) (deploysystem.Snapshot, error) {
	panic("configuration must not call the source")
}

func TestPodOptionsDefaults(t *testing.T) {
	for _, tc := range []struct {
		name        string
		config      *config.PodsDeploySystemConfig
		wantOptions *config.PodProfileOptions
	}{
		{"injected source without config", nil, nil},
		{"injected source with only labels", &config.PodsDeploySystemConfig{Labels: map[string]string{"cluster": "zone"}}, nil},
		{"injected source with explicit empty options", &config.PodsDeploySystemConfig{PodOptions: &config.PodProfileOptions{}}, &config.PodProfileOptions{}},
		{"kubelet without options", &config.PodsDeploySystemConfig{DeploySystem: "k8s"}, &config.PodProfileOptions{}},
		{"kubelet with default enabled", &config.PodsDeploySystemConfig{DeploySystem: "k8s", PodOptions: &config.PodProfileOptions{Default: true}}, &config.PodProfileOptions{Default: true}},
	} {
		t.Run(tc.name, func(t *testing.T) {
			_, cfg := preparePodDiscovery(&Config{PodDiscovery: tc.config})
			if cfg == nil {
				require.Nil(t, tc.wantOptions)
				return
			}
			require.Equal(t, tc.wantOptions, cfg.PodOptions)
		})
	}
}

func TestPreparePodDiscoveryKeepsLegacyYAML(t *testing.T) {
	var cfg Config
	require.NoError(t, yaml.Unmarshal([]byte("pods_deploy_system:\n  deploy_system: kubernetes\n  update_cgroups_period: 2s\n  labels:\n    service: app\n"), &cfg))
	low, pods := preparePodDiscovery(&cfg)
	require.Nil(t, low.PodsDeploySystemConfigDeprecated)
	require.Nil(t, cfg.Profiler.PodsDeploySystemConfigDeprecated.PodOptions)
	require.Equal(t, 2*time.Second, pods.RefreshPeriod())
	require.Equal(t, "app", pods.Labels["service"])
	explicit := &config.PodsDeploySystemConfig{DeploySystem: "k8s"}
	cfg.PodDiscovery = explicit
	_, pods = preparePodDiscovery(&cfg)
	require.Equal(t, explicit.DeploySystem, pods.DeploySystem)
	require.Equal(t, time.Minute, pods.RefreshPeriod())
}

func TestPreparePodDiscoveryRejectsInvalidConfiguration(t *testing.T) {
	for _, test := range []struct {
		name   string
		config config.PodsDeploySystemConfig
		source deploysystem.Source
	}{
		{name: "negative period", config: config.PodsDeploySystemConfig{UpdateCgroupsPeriod: -time.Second}},
		{name: "unknown system", config: config.PodsDeploySystemConfig{DeploySystem: "unknown"}},
		{name: "multiple sources", config: config.PodsDeploySystemConfig{DeploySystem: "k8s"}, source: &fakePodSource{}},
	} {
		t.Run(test.name, func(t *testing.T) {
			_, err := newPodSource(xlog.ForTest(t), &test.config, test.source, nil)
			require.Error(t, err)
		})
	}
}

func TestPodDiscoveryConfigurationPrecedence(t *testing.T) {
	for _, test := range []struct {
		name       string
		yaml       string
		source     deploysystem.Source
		wantSystem string
		wantPeriod time.Duration
		wantError  bool
	}{
		{name: "no discovery", wantPeriod: time.Minute},
		{name: "agent config overrides invalid legacy config", yaml: `pod_discovery:
  deploy_system: kubernetes
  update_cgroups_period: 3s
pods_deploy_system:
  deploy_system: unsupported
  update_cgroups_period: -1s
`, wantSystem: "kubernetes", wantPeriod: 3 * time.Second},
		{name: "explicit empty config disables legacy discovery", yaml: `pod_discovery: {}
pods_deploy_system:
  deploy_system: kubernetes
`, wantPeriod: time.Minute},
		{name: "injected source accepts agent refresh period", source: &fakePodSource{}, yaml: `pod_discovery:
  update_cgroups_period: 2s
`, wantPeriod: 2 * time.Second},
		{name: "agent source conflicts with injected source", source: &fakePodSource{}, yaml: `pod_discovery:
  deploy_system: kubernetes
`, wantError: true},
		{name: "invalid agent config does not fall back", yaml: `pod_discovery:
  deploy_system: unsupported
pods_deploy_system:
  deploy_system: kubernetes
`, wantError: true},
	} {
		t.Run(test.name, func(t *testing.T) {
			var cfg Config
			require.NoError(t, yaml.Unmarshal([]byte(test.yaml), &cfg))
			original, err := yaml.Marshal(cfg)
			require.NoError(t, err)
			low, pods := preparePodDiscovery(&cfg)
			if test.wantError {
				_, err := newPodSource(xlog.ForTest(t), pods, test.source, nil)
				require.Error(t, err)
			} else {
				if pods == nil || pods.DeploySystem == "" {
					source, err := newPodSource(xlog.ForTest(t), pods, test.source, nil)
					require.NoError(t, err)
					require.Equal(t, test.source, source)
				}
				system := ""
				if pods != nil {
					system = pods.DeploySystem
				}
				require.Equal(t, test.wantSystem, system)
				require.Equal(t, test.wantPeriod, pods.RefreshPeriod())
				require.Nil(t, low.PodsDeploySystemConfigDeprecated)
			}
			after, err := yaml.Marshal(cfg)
			require.NoError(t, err)
			require.Equal(t, string(original), string(after))
		})
	}
}
