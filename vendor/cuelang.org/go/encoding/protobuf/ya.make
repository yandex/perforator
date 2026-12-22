GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v0.13.2)

SRCS(
    errors.go
    parse.go
    protobuf.go
    types.go
    util.go
)

END()

RECURSE(
    jsonpb
    pbinternal
    textproto
)
