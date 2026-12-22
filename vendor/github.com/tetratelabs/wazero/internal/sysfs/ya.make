GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v1.12.0)

SRCS(
    adapter.go
    dir.go
    dirfs.go
    file.go
    oflag.go
    osfile.go
    readfs.go
    sock.go
    stat.go
    sysfs.go
)

IF (ARCH_X86_64)
    SRCS(
        poll.go
        sock_supported.go
    )
ENDIF()

IF (ARCH_ARM64)
    SRCS(
        poll.go
        sock_supported.go
    )
ENDIF()

IF (OS_LINUX)
    SRCS(
        datasync_linux.go
        file_unix.go
        futimens.go
        futimens_linux.go
        ino_unix.go
        nonblock_unix.go
        open_file_supported.go
        open_file_unix.go
        poll_linux.go
        rename_unix.go
        sock_unix.go
        stat_supported.go
        sync.go
        unlink_unix.go
    )
ENDIF()

IF (OS_LINUX AND ARCH_ARM6 OR OS_LINUX AND ARCH_ARM7)
    SRCS(
        poll.go
        sock_supported.go
    )
ENDIF()

IF (OS_DARWIN)
    SRCS(
        datasync_unsupported.go
        file_unix.go
        futimens.go
        futimens_darwin.go
        futimens_darwin.s
        ino_unix.go
        nonblock_unix.go
        open_file_darwin.go
        open_file_unix.go
        poll_darwin.go
        poll_darwin.s
        rename_unix.go
        sock_unix.go
        stat_supported.go
        sync.go
        syscall6_darwin.go
        unlink_unix.go
    )
ENDIF()

IF (OS_WINDOWS)
    SRCS(
        datasync_unsupported.go
        file_windows.go
        futimens_windows.go
        ino_windows.go
        nonblock_windows.go
        open_file_windows.go
        poll_windows.go
        rename_windows.go
        sock_windows.go
        stat_windows.go
        sync_windows.go
        unlink_windows.go
    )
ENDIF()

IF (OS_ANDROID)
    SRCS(
        datasync_linux.go
        file_unix.go
        futimens.go
        futimens_linux.go
        ino_unix.go
        nonblock_unix.go
        open_file_supported.go
        open_file_unix.go
        poll_linux.go
        rename_unix.go
        sock_unix.go
        stat_supported.go
        sync.go
        unlink_unix.go
    )
ENDIF()

IF (OS_EMSCRIPTEN)
    SRCS(
        datasync_unsupported.go
        file_unsupported.go
        futimens_unsupported.go
        ino_unsupported.go
        nonblock_unsupported.go
        open_file_unix.go
        open_file_unsupported.go
        poll_unsupported.go
        rename_unsupported.go
        sock_unsupported.go
        stat_unsupported.go
        sync.go
        unlink_unsupported.go
    )
ENDIF()

END()
