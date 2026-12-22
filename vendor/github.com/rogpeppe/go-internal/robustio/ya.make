GO_LIBRARY()

LICENSE(BSD-3-Clause)

VERSION(v1.15.0)

SRCS(
    robustio.go
)

IF (OS_LINUX)
    SRCS(
        robustio_other.go
    )
ENDIF()

IF (OS_DARWIN)
    SRCS(
        robustio_darwin.go
        robustio_flaky.go
    )
ENDIF()

IF (OS_WINDOWS)
    SRCS(
        robustio_flaky.go
        robustio_windows.go
    )
ENDIF()

IF (OS_ANDROID)
    SRCS(
        robustio_other.go
    )
ENDIF()

IF (OS_EMSCRIPTEN)
    SRCS(
        robustio_other.go
    )
ENDIF()

END()
