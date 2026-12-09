GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v0.24.1-0.20261001053825-dbc26066f70a)

SRCS(
    internal.go
    version.go
)

GO_TEST_SRCS(internal_test.go)

END()

RECURSE(
    compute
    credsfile
    gotest
    jwt
    regionalaccessboundary
    retry
    testutil
    transport
)
