GO_LIBRARY()

LICENSE(
    Apache-2.0 AND
    BSD-3-Clause
)

VERSION(v1.47.0)

ALL_GO_SRCS()

GO_TEST_SRCS(
    dedup_test.go
    truncate_test.go
)

GO_XTEST_SRCS(dedup_benchmark_test.go)

END()

RECURSE(
    gotest
)
