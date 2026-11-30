GO_LIBRARY()

ALL_GO_SRCS()

GO_XTEST_SRCS(
    selector_iter_test.go
    selector_str_test.go
)

END()

RECURSE(
    condition
    gotest
    matcherprocessor
    operator
    parser
    querylangopsalpha
    template
)
