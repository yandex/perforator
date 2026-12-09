GO_LIBRARY()

LICENSE(BSD-3-Clause)

VERSION(v0.58.0)

SRCS(
    argon2.go
    blake2b.go
    blamka_generic.go
)

GO_TEST_SRCS(argon2_test.go)

IF (ARCH_X86_64)
    SRCS(
        blamka_amd64.go
        blamka_amd64.s
    )
ENDIF()

IF (ARCH_ARM64)
    SRCS(
        blamka_ref.go
    )
ENDIF()

IF (OS_LINUX AND ARCH_ARM6 OR OS_LINUX AND ARCH_ARM7)
    SRCS(
        blamka_ref.go
    )
ENDIF()

IF (OS_EMSCRIPTEN)
    SRCS(
        blamka_ref.go
    )
ENDIF()

END()

RECURSE(
    gotest
)
