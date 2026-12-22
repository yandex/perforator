GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v0.13.2)

SRCS(
    mmap.go
)

IF (OS_LINUX)
    SRCS(
        mmap_unix.go
    )
ENDIF()

IF (OS_DARWIN)
    SRCS(
        mmap_unix.go
    )
ENDIF()

IF (OS_WINDOWS)
    SRCS(
        mmap_windows.go
    )
ENDIF()

IF (OS_ANDROID)
    SRCS(
        mmap_unix.go
    )
ENDIF()

IF (OS_EMSCRIPTEN)
    SRCS(
        mmap_other.go
    )
ENDIF()

END()
