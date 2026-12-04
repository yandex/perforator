GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v1.85.0)

ALL_GO_SRCS()

GO_XTEST_SRCS(
    access_token_test.go
    tls_test.go
    xds_test.go
)

END()

RECURSE(
    gotest
)
