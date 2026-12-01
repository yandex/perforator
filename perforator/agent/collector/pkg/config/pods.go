package config

import (
	"time"

	"github.com/yandex/perforator/perforator/agent/collector/pkg/deploysystem/kubelet"
)

type PodsDeploySystemConfig struct {
	DeploySystem        string             `yaml:"deploy_system,omitempty"`
	PodOptions          *PodProfileOptions `yaml:"pod_options,omitempty"`
	UpdateCgroupsPeriod time.Duration      `yaml:"update_cgroups_period"`
	Labels              map[string]string  `yaml:"labels,omitempty"`
	KubernetesConfig    kubelet.Config     `yaml:"kubernetes,omitempty"`
}

func (c *PodsDeploySystemConfig) RefreshPeriod() time.Duration {
	if c == nil || c.UpdateCgroupsPeriod == 0 {
		return time.Minute
	}
	return c.UpdateCgroupsPeriod
}
