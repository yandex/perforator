package agent

import (
	"errors"
	"fmt"

	"github.com/yandex/perforator/perforator/agent/collector/pkg/agent/custom_profiling_operation"
	"github.com/yandex/perforator/perforator/agent/collector/pkg/cgroups"
	"github.com/yandex/perforator/perforator/agent/collector/pkg/config"
	"github.com/yandex/perforator/perforator/agent/collector/pkg/deploysystem"
	"github.com/yandex/perforator/perforator/agent/collector/pkg/deploysystem/kubelet"
	agent_gateway_client "github.com/yandex/perforator/perforator/internal/agent_gateway/client"
	"github.com/yandex/perforator/perforator/pkg/xlog"
)

type Config struct {
	// PodDiscovery takes precedence over the legacy pods_deploy_system field.
	PodDiscovery     *config.PodsDeploySystemConfig            `yaml:"pod_discovery,omitempty"`
	AgentGateway     *agent_gateway_client.Config              `yaml:"agent_gateway"`
	DebugModeToggler *DebugModeTogglerConfig                   `yaml:"debug_mode_toggler"`
	Profiler         config.Config                             `yaml:",inline"`
	CPOService       *custom_profiling_operation.ServiceConfig `yaml:"custom_profiling_operation"`
}

func WithDeploySystem(source deploysystem.Source) Option {
	return func(o *agentOptions) { o.deploySystem = source }
}

// preparePodDiscovery selects the agent configuration, falling back to the legacy
// profiler field. It does not modify the caller's configuration.
func preparePodDiscovery(c *Config) (config.Config, *config.PodsDeploySystemConfig) {
	local := c.Profiler
	pods := c.PodDiscovery
	if pods == nil {
		pods = local.PodsDeploySystemConfigDeprecated
	}
	local.PodsDeploySystemConfigDeprecated = nil
	if pods != nil && pods.DeploySystem != "" && pods.PodOptions == nil {
		// Legacy built-in discovery requires an explicit opt-in to profile pods.
		cfg := *pods
		cfg.PodOptions = &config.PodProfileOptions{Default: false}
		pods = &cfg
	}
	return local, pods
}

func newPodSource(l xlog.Logger, cfg *config.PodsDeploySystemConfig, supplied deploysystem.Source, hints *cgroups.CgroupHints) (deploysystem.Source, error) {
	if cfg.RefreshPeriod() <= 0 {
		return nil, errors.New("pod refresh period must be positive")
	}
	if cfg == nil || cfg.DeploySystem == "" {
		return supplied, nil
	}
	if supplied != nil {
		return nil, errors.New("multiple pod discovery sources configured")
	}
	switch cfg.DeploySystem {
	case "k8s", "kubernetes":
		return kubelet.NewSource(l, cfg.KubernetesConfig, hints)
	default:
		return nil, fmt.Errorf("unsupported deploy system %q", cfg.DeploySystem)
	}
}
