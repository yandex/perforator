GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v1.12.0)

SRCS(
    call_engine.go
    engine.go
    engine_cache.go
    hostmodule.go
    memmove.go
    module_engine.go
)

IF (ARCH_X86_64)
    SRCS(
        entrypoint_amd64.go
        isa_amd64.go
    )
ENDIF()

IF (ARCH_ARM64)
    SRCS(
        entrypoint_arm64.go
        isa_arm64.go
    )
ENDIF()

IF (OS_LINUX AND ARCH_ARM6 OR OS_LINUX AND ARCH_ARM7)
    SRCS(
        entrypoint_other.go
        isa_other.go
    )
ENDIF()

IF (OS_EMSCRIPTEN)
    SRCS(
        entrypoint_other.go
        isa_other.go
    )
ENDIF()

END()

RECURSE(
    backend
    frontend
    ssa
    wazevoapi
)
