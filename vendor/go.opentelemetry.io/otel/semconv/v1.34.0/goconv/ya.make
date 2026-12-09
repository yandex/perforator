GO_LIBRARY()

LICENSE(
    Apache-2.0 AND
    BSD-3-Clause
)

VERSION(v1.47.0)

ALL_GO_TEST_SRCS()

SRCS(
    metric.go
)

END()

RECURSE(
    gotest
)
