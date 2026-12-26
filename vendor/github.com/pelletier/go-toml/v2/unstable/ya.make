GO_LIBRARY()

LICENSE(MIT)

VERSION(v2.4.2)

SRCS(
    ast.go
    bridge.go
    doc.go
    kind.go
    parser.go
    unmarshaler.go
)

GO_TEST_SRCS(
    ast_test.go
    benchmark_test.go
    kind_test.go
    parser_test.go
)

END()

RECURSE(
    gotest
)
