GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v3.2.1)

SRCS(
    bigint.go
    bigint_go1.15.go
    condition.go
    const.go
    context.go
    decimal.go
    decomposer.go
    doc.go
    error.go
    form_string.go
    format.go
    loop.go
    round.go
    table.go
)

GO_TEST_SRCS(
    # bench_test.go
    # bigint_go1.14_test.go
    # bigint_go1.15_test.go
    # bigint_test.go
    # const_test.go
    # decimal_test.go
    # decomposer_test.go
    # error_test.go
    # gda_test.go
    # table_test.go
)

GO_XTEST_SRCS(
    # example_test.go
)

END()

RECURSE(
    gotest
)
