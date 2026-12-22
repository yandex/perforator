GO_LIBRARY()

LICENSE(BSD-3-Clause)

VERSION(v1.15.0)

SRCS(
    lockedfile.go
    lockedfile_filelock.go
    mutex.go
)

GO_XTEST_SRCS(
    lockedfile_test.go
    transform_test.go
)

END()

RECURSE(
    gotest
    internal
)
