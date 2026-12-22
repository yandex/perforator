GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v1.12.0)

SRCS(
    checkpoint.go
    close.go
    compilationworkers.go
    experimental.go
    features.go
    importresolver.go
    listener.go
    memory.go
)

END()

RECURSE(
    sys
)
