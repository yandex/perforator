GO_LIBRARY()

LICENSE(BSD-3-Clause)

VERSION(v2.27.0)

SRCS(
    internallog.go
)

END()

RECURSE(
    grpclog
    internal
)
