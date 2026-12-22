GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v0.13.2)

SRCS(
    ast.go
    comments.go
    ident.go
    importpath.go
    walk.go
)

END()

RECURSE(
    astutil
)
