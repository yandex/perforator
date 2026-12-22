GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v0.13.2)

SRCS(
    robustio.go
)

IF (OS_LINUX)
    SRCS(
        robustio_other.go
        robustio_posix.go
    )
ENDIF()

IF (OS_DARWIN)
    SRCS(
        robustio_darwin.go
        robustio_flaky.go
        robustio_posix.go
    )
ENDIF()

IF (OS_WINDOWS)
    SRCS(
        gopls_windows.go
        robustio_flaky.go
        robustio_windows.go
    )
ENDIF()

IF (OS_ANDROID)
    SRCS(
        robustio_other.go
        robustio_posix.go
    )
ENDIF()

IF (OS_EMSCRIPTEN)
    SRCS(
        robustio_other.go
        robustio_posix.go
    )
ENDIF()

END()
