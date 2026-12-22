GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v0.13.2)

SRCS(
    detect.go
    encoder.go
    encoding.go
)

END()

RECURSE(
    gotypes
    json
    yaml
)
