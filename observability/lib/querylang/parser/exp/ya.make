GO_LIBRARY()

ALL_GO_SRCS()

GO_XTEST_SRCS(
    parse_error_test.go
    parser_test.go
    utils_test.go
)

END()

RECURSE(
    generated
    gotest
)
