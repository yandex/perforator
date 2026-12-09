GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v1.3.0)

SRCS(
    longrunning.go
)

GO_TEST_SRCS(
    example_test.go
    longrunning_test.go
)

GO_XTEST_SRCS(lro_tracing_test.go)

END()

RECURSE(
    autogen
    gotest
    internal
)
