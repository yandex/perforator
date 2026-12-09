GO_LIBRARY()

LICENSE(BSD-3-Clause)

VERSION(v2.27.0)

SRCS(
    call_option.go
    content_type.go
    feature.go
    gax.go
    header.go
    invoke.go
    proto_json_stream_go127.go
    telemetry.go
    validator.go
)

END()

RECURSE(
    apierror
    callctx
    internal
    internallog
    iterator
)
