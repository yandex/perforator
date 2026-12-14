GO_LIBRARY()

LICENSE(MIT)

VERSION(v5.9.2)

SRCS(
    doc.go
    write.go
)

GO_TEST_SRCS(write_test.go)

END()

RECURSE(
    gotest
)
