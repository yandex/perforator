GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v1.0.1-0.20261015205711-63db54280247)

SRCS(
    set.go
)

GO_TEST_SRCS(set_test.go)

END()

RECURSE(
    gotest
)
