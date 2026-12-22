GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v1.12.0)

SRCS(
    abi.go
    backend.go
    compiler.go
    compiler_lower.go
    go_call.go
    machine.go
    vdef.go
)

END()

RECURSE(
    isa
    regalloc
)
