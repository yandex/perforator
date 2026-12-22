GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v0.13.2)

SRCS(
    autostart_default.go
    binder.go
    dialer.go
    goenv.go
    lsprpc.go
)

IF (OS_LINUX)
    SRCS(
        autostart_posix.go
    )
ENDIF()

IF (OS_DARWIN)
    SRCS(
        autostart_posix.go
    )
ENDIF()

IF (OS_ANDROID)
    SRCS(
        autostart_posix.go
    )
ENDIF()

END()
