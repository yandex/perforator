GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v0.24.1-0.20261001053825-dbc26066f70a)

SRCS(
    idtoken.go
    impersonate.go
)

GO_TEST_SRCS(impersonate_test.go)

END()

RECURSE(
    gotest
)
