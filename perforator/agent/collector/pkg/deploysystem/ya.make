GO_LIBRARY()

SRCS(
    resolver.go
    source.go
)

GO_TEST_SRCS(resolver_test.go)

END()

RECURSE_FOR_TESTS(gotest)

RECURSE(
    kubelet
)
