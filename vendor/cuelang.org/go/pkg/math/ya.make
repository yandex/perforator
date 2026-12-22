GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v0.13.2)

SRCS(
    big.go
    manual.go
    math.go
    pkg.go
)

END()

RECURSE(
    bits
)
