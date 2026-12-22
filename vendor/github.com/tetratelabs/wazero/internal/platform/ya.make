GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v1.12.0)

SRCS(
    cpuid.go
    crypto.go
    platform.go
    time.go
)

IF (ARCH_X86_64)
    SRCS(
        cpuid_amd64.go
    )
ENDIF()

IF (ARCH_ARM64)
    SRCS(
        cpuid_arm64.go
    )
ENDIF()

IF (OS_LINUX)
    SRCS(
        mmap_linux.go
        mmap_unix.go
        path.go
        time_notwindows.go
    )
ENDIF()

IF (OS_LINUX AND ARCH_ARM6 OR OS_LINUX AND ARCH_ARM7)
    SRCS(
        cpuid_unsupported.go
    )
ENDIF()

IF (OS_DARWIN)
    SRCS(
        mmap_other.go
        mmap_unix.go
        path.go
        time_notwindows.go
    )
ENDIF()

IF (OS_WINDOWS)
    SRCS(
        mmap_windows.go
        path_windows.go
        time_windows.go
    )
ENDIF()

IF (OS_ANDROID)
    SRCS(
        mmap_linux.go
        mmap_unix.go
        path.go
        time_notwindows.go
    )
ENDIF()

IF (OS_EMSCRIPTEN)
    SRCS(
        cpuid_unsupported.go
        mmap_unsupported.go
        path.go
        time_notwindows.go
    )
ENDIF()

END()
