GO_LIBRARY()

LICENSE(
    Apache-2.0 AND
    BSD-3-Clause
)

VERSION(v1.45.0)

SRCS(
    gen.go
    reuse_slice.go
)

END()

RECURSE(
    aggregate
    attrnorm
    observ
    reservoir
    x
)
