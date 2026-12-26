GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v0.7.0)

SRCS(
    doc.go
)

IF (OS_LINUX)
    SRCS(
        sequential_unix.go
    )
ENDIF()

IF (OS_DARWIN)
    SRCS(
        sequential_unix.go
    )
ENDIF()

IF (OS_WINDOWS)
    SRCS(
        sequential_windows.go
        sequential_windows_go126.go
    )
ENDIF()

IF (OS_ANDROID)
    SRCS(
        sequential_unix.go
    )
ENDIF()

IF (OS_EMSCRIPTEN)
    SRCS(
        sequential_unix.go
    )
ENDIF()

END()
