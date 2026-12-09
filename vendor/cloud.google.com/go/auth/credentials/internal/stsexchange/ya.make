GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v0.24.1-0.20261001053825-dbc26066f70a)

SRCS(
    sts_exchange.go
)

GO_TEST_SRCS(sts_exchange_test.go)

END()

RECURSE(
    gotest
)
