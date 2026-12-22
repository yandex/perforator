GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v0.13.2)

SRCS(
    pkg.go
)

END()

RECURSE(
    cli
    exec
    file
    http
    os
)
