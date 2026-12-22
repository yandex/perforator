GO_LIBRARY()

LICENSE(MIT)

VERSION(v2.2.4)

SRCS(
    ast.go
    builder.go
    doc.go
    kind.go
    parser.go
    scanner.go
    unmarshaler.go
)

GO_TEST_SRCS(
    benchmark_test.go
    parser_test.go
)

END()

RECURSE(
    gotest
)
