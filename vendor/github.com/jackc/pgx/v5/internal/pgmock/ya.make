GO_LIBRARY()

LICENSE(MIT)

VERSION(v5.9.2)

SRCS(
    pgmock.go
)

GO_XTEST_SRCS(pgmock_test.go)

END()

RECURSE(
    gotest
)
