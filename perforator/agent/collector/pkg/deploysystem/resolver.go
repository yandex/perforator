package deploysystem

import (
	"errors"
	"fmt"
	"maps"
	"path"
	"slices"
	"strings"
	"sync"
	"time"

	"github.com/yandex/perforator/library/go/core/metrics"
)

var errNotReady = errors.New("pod discovery is not ready")

type podContainers struct {
	serviceName string
	names       map[string]string
}

// Resolver indexes immutable, complete snapshots. A failed refresh leaves the
// last successful snapshot available for lookups, even when it is stale.
type Resolver struct {
	mu          sync.RWMutex
	observedAt  time.Time
	podsByName  map[string][]*Pod
	containers  map[RelativeCgroupPath]podContainers
	snapshotAge metrics.FuncIntGauge
}

func NewResolver(m metrics.Registry) *Resolver {
	r := &Resolver{}
	createdAt := time.Now()
	// Age in whole seconds, evaluated at collection time. Before the first
	// successful observation, measure how long the resolver has been waiting.
	r.snapshotAge = m.FuncIntGauge("discovery.snapshot.age", func() int64 {
		r.mu.RLock()
		observedAt := r.observedAt
		r.mu.RUnlock()
		if observedAt.IsZero() {
			observedAt = createdAt
		}
		return int64(time.Since(observedAt).Seconds())
	})
	return r
}

func clonePod(pod Pod) *Pod {
	pod.Metadata = maps.Clone(pod.Metadata)
	pod.Containers = slices.Clone(pod.Containers)
	return &pod
}

func validateCgroupPath(relativePath RelativeCgroupPath) error {
	name := string(relativePath)
	if name == "" || path.IsAbs(name) || path.Clean(name) != name || strings.ContainsRune(name, 0) {
		return fmt.Errorf("invalid relative pod cgroup path %q", name)
	}
	for _, part := range strings.Split(name, "/") {
		if part == "." || part == ".." {
			return fmt.Errorf("invalid pod cgroup path %q", name)
		}
	}
	return nil
}

func (r *Resolver) Publish(snapshot Snapshot) error {
	if snapshot.ObservedAt.IsZero() || snapshot.ObservedAt.After(time.Now()) {
		return errors.New("invalid pod observation timestamp")
	}
	podsByName := make(map[string][]*Pod)
	containers := make(map[RelativeCgroupPath]podContainers)
	for _, pod := range snapshot.Pods {
		key := pod.CgroupPath
		if err := validateCgroupPath(key); err != nil {
			return err
		}
		if _, exists := containers[key]; exists {
			return fmt.Errorf("duplicate pod cgroup %q", pod.CgroupPath)
		}
		if pod.Name != "" {
			podsByName[pod.Name] = append(podsByName[pod.Name], clonePod(pod))
		}
		names := make(map[string]string, len(pod.Containers))
		for _, container := range pod.Containers {
			name := container.CgroupBaseName
			if name == "" {
				continue
			}
			if _, exists := names[name]; exists {
				return fmt.Errorf("duplicate container cgroup %q under %q", name, key)
			}
			names[name] = container.Name
		}
		containers[key] = podContainers{serviceName: pod.ServiceName, names: names}
	}
	r.mu.Lock()
	defer r.mu.Unlock()
	if snapshot.ObservedAt.Before(r.observedAt) {
		return errors.New("pod observation timestamp went backwards")
	}
	r.observedAt = snapshot.ObservedAt
	r.podsByName = podsByName
	r.containers = containers
	return nil
}

// FindPodsByName returns all local pods with the given name in the last snapshot.
// The returned slice and pods (including Metadata and Containers) are read-only.
// They remain valid after a new snapshot is published.
// It returns an error until the first snapshot is published.
func (r *Resolver) FindPodsByName(name string) ([]*Pod, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()
	if r.observedAt.IsZero() {
		return nil, errNotReady
	}
	return r.podsByName[name], nil
}

// ResolveContainer returns the pod service and container names observed for this cgroup.
func (r *Resolver) ResolveContainer(parentCgroupPath, containerCgroupBaseName string) (podServiceName, containerName string, found bool) {
	r.mu.RLock()
	defer r.mu.RUnlock()
	pod := r.containers[RelativeCgroupPath(parentCgroupPath)]
	name, found := pod.names[containerCgroupBaseName]
	if !found {
		return "", "", false
	}
	return pod.serviceName, name, true
}

// PodContainerResolver resolves samples for one tracked cgroup against the latest snapshot.
type PodContainerResolver struct {
	resolver *Resolver
	path     RelativeCgroupPath
}

func (r *Resolver) ContainersForPod(path RelativeCgroupPath) PodContainerResolver {
	return PodContainerResolver{resolver: r, path: path}
}

func (p PodContainerResolver) ResolveContainer(parentCgroupPath, baseName string) (string, string, bool) {
	if parentCgroupPath != string(p.path) {
		return "", "", false
	}
	return p.resolver.ResolveContainer(parentCgroupPath, baseName)
}
