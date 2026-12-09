GO_LIBRARY()

LICENSE(BSD-3-Clause)

VERSION(v0.58.0)

SRCS(
    blake2b.go
    blake2b_generic.go
    blake2x.go
    register.go
)

GO_TEST_SRCS(blake2b_test.go)

IF (ARCH_X86_64)
    SRCS(
        blake2bAVX2_amd64.go
        blake2bAVX2_amd64.s
        blake2b_amd64.s
    )
ENDIF()

IF (ARCH_ARM64)
    SRCS(
        blake2b_ref.go
    )
ENDIF()

IF (OS_LINUX AND ARCH_ARM6 OR OS_LINUX AND ARCH_ARM7)
    SRCS(
        blake2b_ref.go
    )
ENDIF()

IF (OS_EMSCRIPTEN)
    SRCS(
        blake2b_ref.go
    )
ENDIF()

END()

RECURSE(
    gotest
)
