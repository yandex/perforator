GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v0.24.1-0.20261001053825-dbc26066f70a)

SRCS(
    cba.go
    s2a.go
    transport.go
)

GO_TEST_SRCS(
    cba_test.go
    s2a_test.go
    transport_test.go
)

END()

RECURSE(
    cert
    gotest
    headers
)
