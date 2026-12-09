GO_LIBRARY()

LICENSE(BSD-3-Clause)

VERSION(v0.43.0)

SRCS(
    merge.go
    rangetable.go
    tables17.0.0.go
)

GO_TEST_SRCS(
    merge_test.go
    rangetable_test.go
)

END()

RECURSE(
    gotest
)
