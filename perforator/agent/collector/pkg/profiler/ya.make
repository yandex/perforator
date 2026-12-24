GO_LIBRARY()

SRCS(
    cgroupevent.go
    container_resolver.go
    event_listener.go
    native_pipeline.go
    native_profile_upload.go
    native_runtime.go
    native_targets.go
    native_uprobes.go
    perf_event_manager.go
    pidprofile.go
    profile_builder.go
    profiler.go
    sample_consumer.go
    sample_consumer_registry.go
    sample_filter.go
    sample_processor.go
    tma.go
    uprobe_registry.go
)

GO_TEST_SRCS(
    profile_builder_test.go
    sample_consumer_test.go
    uprobe_registry_test.go
)

END()

RECURSE_FOR_TESTS(
    gotest
)
