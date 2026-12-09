GO_LIBRARY()

LICENSE(MIT)

VERSION(v1.1.0)

SRCS(
    capture_metrics.go
    docs.go
    wrap_generated.go
)

GO_TEST_SRCS(
    capture_metrics_bench_test.go
    capture_metrics_test.go
    unwrap_test.go
    wrap_bench_test.go
    wrap_generated_test.go
    wrap_test.go
)

END()

RECURSE(
    gotest
)
