GO_LIBRARY()

LICENSE(BSD-3-Clause)

VERSION(v1.15.0)

SRCS(
    filelock.go
)

GO_XTEST_SRCS(filelock_test.go)

IF (OS_LINUX)
    SRCS(
        filelock_unix.go
    )
ENDIF()

IF (OS_DARWIN)
    SRCS(
        filelock_unix.go
    )
ENDIF()

IF (OS_WINDOWS)
    SRCS(
        filelock_windows.go
    )
ENDIF()

IF (OS_ANDROID)
    SRCS(
        filelock_unix.go
    )
ENDIF()

IF (OS_EMSCRIPTEN)
    SRCS(
        filelock_other.go
    )
ENDIF()

END()

RECURSE(
    gotest
)
