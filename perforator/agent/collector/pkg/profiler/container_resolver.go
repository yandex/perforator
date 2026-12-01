package profiler

// ContainerResolver identifies a container by its pod cgroup and its own cgroup basename.
type ContainerResolver interface {
	// parentCgroupPath is relative to the local cgroup mount.
	ResolveContainer(parentCgroupPath, containerCgroupBaseName string) (podServiceName, containerName string, found bool)
}

// WithTargetContainerResolver supplies the resolver for samples collected by this target.
func WithTargetContainerResolver(resolver ContainerResolver) TraceOption {
	return func(o *traceOptions) { o.containerResolver = resolver }
}
