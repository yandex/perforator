GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v1.12.0)

SRCS(
    clock.go
    error.go
    stat.go
)

IF (OS_LINUX)
    SRCS(
        stat_posix.go
    )
ENDIF()

IF (OS_DARWIN)
    SRCS(
        stat_bsd.go
    )
ENDIF()

IF (OS_WINDOWS)
    SRCS(
        stat_windows.go
    )
ENDIF()

IF (OS_ANDROID)
    SRCS(
        stat_posix.go
    )
ENDIF()

IF (OS_EMSCRIPTEN)
    SRCS(
        stat_unsupported.go
    )
ENDIF()

END()
