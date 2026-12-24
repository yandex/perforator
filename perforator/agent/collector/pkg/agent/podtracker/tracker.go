package podtracker

import (
	"context"
	"fmt"
	"maps"
	"time"

	"github.com/yandex/perforator/library/go/core/log"
	"github.com/yandex/perforator/library/go/core/metrics"
	"github.com/yandex/perforator/perforator/agent/collector/pkg/config"
	"github.com/yandex/perforator/perforator/agent/collector/pkg/deploysystem"
	"github.com/yandex/perforator/perforator/agent/collector/pkg/profiler"
)

type podTargetUpdater interface {
	TraceCgroups([]*profiler.CgroupConfig) error
}

type Tracker struct {
	// PublishPods supplies a validated snapshot to targets that resolve containers themselves.
	PublishPods func([]deploysystem.Pod) error

	refreshPeriod time.Duration
	log           log.Logger
	source        deploysystem.Source
	cache         *deploysystem.Resolver
	targets       podTargetUpdater
	labels        map[string]string
	defaults      map[string]string
}

func New(l log.Logger, r metrics.Registry, source deploysystem.Source, targets podTargetUpdater, cfg *config.PodsDeploySystemConfig, defaults map[string]string) *Tracker {
	l = l.WithName("podsTracker")
	var labels map[string]string
	if cfg != nil {
		labels = cfg.Labels
		if cfg.PodOptions != nil {
			source = newFilteringSource(source, l.WithName("podFilter"), *cfg.PodOptions)
		}
	}
	return &Tracker{
		log:           l,
		source:        source,
		cache:         deploysystem.NewResolver(r),
		targets:       targets,
		labels:        maps.Clone(labels),
		defaults:      maps.Clone(defaults),
		refreshPeriod: cfg.RefreshPeriod(),
	}
}

// ContainerResolver resolves containers across all pods in the latest snapshot.
func (p *Tracker) ContainerResolver() profiler.ContainerResolver {
	return p.cache
}

func (p *Tracker) refresh(ctx context.Context) error {
	snapshot, err := p.source.Snapshot(ctx)
	if err != nil {
		return fmt.Errorf("observe local pods: %w", err)
	}
	if err := p.cache.Publish(snapshot); err != nil {
		return fmt.Errorf("publish local pods: %w", err)
	}
	if p.PublishPods != nil {
		if err := p.PublishPods(snapshot.Pods); err != nil {
			return fmt.Errorf("publish pod metadata: %w", err)
		}
	}
	configs := make([]*profiler.CgroupConfig, 0, len(snapshot.Pods))
	for _, pod := range snapshot.Pods {
		opts := make([]profiler.TraceOption, 0, 2)
		opts = append(opts, profiler.WithProfileLabels(podProfileLabels(snapshot.Host, p.defaults, pod.Metadata, p.labels)))
		if p.PublishPods == nil {
			opts = append(opts, profiler.WithTargetContainerResolver(p.cache.ContainersForPod(pod.CgroupPath)))
		}
		configs = append(configs, &profiler.CgroupConfig{Name: string(pod.CgroupPath), Opts: opts})
	}
	return p.targets.TraceCgroups(configs)
}

func podProfileLabels(host string, defaults, sourceLabels, overrides map[string]string) map[string]string {
	labels := map[string]string{"host": host}
	maps.Copy(labels, defaults)
	maps.Copy(labels, sourceLabels)
	maps.Copy(labels, overrides)
	return labels
}

func (p *Tracker) Run(ctx context.Context) error {
	if p.refreshPeriod <= 0 {
		return fmt.Errorf("pod refresh period must be positive")
	}
	for {
		if err := ctx.Err(); err != nil {
			return err
		}
		if err := p.refresh(ctx); err != nil && ctx.Err() == nil {
			p.log.Warn("Failed to refresh local pods", log.Error(err))
		}
		select {
		case <-ctx.Done():
			return ctx.Err()
		case <-time.After(p.refreshPeriod):
		}
	}
}
