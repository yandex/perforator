GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v1.12.0)

SRCS(
    builder.go
    cache.go
    config.go
    fsconfig.go
    runtime.go
)

END()

RECURSE(
    api
    experimental
    imports
    internal
    sys
)
