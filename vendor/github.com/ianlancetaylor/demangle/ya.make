GO_LIBRARY()

LICENSE(BSD-3-Clause)

VERSION(v0.0.0-20251118225945-96ee0021ea0f)

SRCS(
    ast.go
    demangle.go
    rust.go
)

GO_TEST_SRCS(
    ast_test.go
    cases_test.go
    demangle_test.go
    expected_test.go
    fuzz_test.go
    rust_expected_test.go
)

END()

RECURSE(
    gotest
)
