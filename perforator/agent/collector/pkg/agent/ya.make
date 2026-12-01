GO_LIBRARY()

SRCS(
    agent.go
    config.go
    debug_toggler.go
)

GO_TEST_SRCS(
    config_test.go
)

END()

RECURSE_FOR_TESTS(gotest)

RECURSE(
    custom_profiling_operation
    podtracker
)
