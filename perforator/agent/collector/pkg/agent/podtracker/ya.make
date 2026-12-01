GO_LIBRARY()

SRCS(
    filter.go
    tracker.go
)

GO_TEST_SRCS(
    filter_test.go
    tracker_test.go
)

END()

RECURSE_FOR_TESTS(gotest)
