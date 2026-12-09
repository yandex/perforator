GO_LIBRARY()

LICENSE(BSD-3-Clause)

VERSION(v2.27.0)

SRCS(
    internal.go
)

END()

RECURSE(
    bookpb
    logtest
)
