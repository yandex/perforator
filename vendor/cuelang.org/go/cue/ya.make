GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v0.13.2)

SRCS(
    attribute.go
    build.go
    builtin.go
    context.go
    cue.go
    decode.go
    errors.go
    format.go
    instance.go
    marshal.go
    op.go
    path.go
    query.go
    types.go
    version.go
)

END()

RECURSE(
    ast
    build
    cuecontext
    errors
    format
    interpreter
    literal
    load
    parser
    scanner
    stats
    token
)
