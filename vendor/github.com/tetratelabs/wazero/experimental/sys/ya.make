GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v1.12.0)

SRCS(
    dir.go
    errno.go
    error.go
    file.go
    fs.go
    oflag.go
    poll.go
    syscall_errno.go
    time.go
    unimplemented.go
)

IF (OS_LINUX)
    SRCS(
        syscall_errno_notwindows.go
    )
ENDIF()

IF (OS_DARWIN)
    SRCS(
        syscall_errno_notwindows.go
    )
ENDIF()

IF (OS_WINDOWS)
    SRCS(
        syscall_errno_windows.go
    )
ENDIF()

IF (OS_ANDROID)
    SRCS(
        syscall_errno_notwindows.go
    )
ENDIF()

IF (OS_EMSCRIPTEN)
    SRCS(
        syscall_errno_notwindows.go
    )
ENDIF()

END()
