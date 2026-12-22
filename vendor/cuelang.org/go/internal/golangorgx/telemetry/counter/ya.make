GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v0.13.2)

SRCS(
    doc.go
)

IF (ARCH_X86_64)
    SRCS(
        counter.go
    )
ENDIF()

IF (OS_LINUX AND ARCH_ARM64)
    SRCS(
        counter.go
    )
ENDIF()

IF (OS_LINUX AND ARCH_ARM6 OR OS_LINUX AND ARCH_ARM7)
    SRCS(
        counter.go
    )
ENDIF()

IF (OS_DARWIN AND ARCH_ARM64)
    SRCS(
        counter.go
    )
ENDIF()

IF (OS_WINDOWS AND ARCH_ARM64)
    SRCS(
        counter.go
    )
ENDIF()

IF (OS_ANDROID)
    SRCS(
        counter_disabled.go
    )
ENDIF()

IF (OS_EMSCRIPTEN)
    SRCS(
        counter_disabled.go
    )
ENDIF()

END()
