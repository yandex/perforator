GO_LIBRARY()

LICENSE(MIT)

VERSION(v0.1.16)

SRCS(
    noncolorable.go
)

GO_TEST_SRCS(
    colorable_test.go
    noncolorable_spans_test.go
)

IF (OS_LINUX)
    SRCS(
        colorable_others.go
    )
ENDIF()

IF (OS_DARWIN)
    SRCS(
        colorable_others.go
    )
ENDIF()

IF (OS_WINDOWS)
    SRCS(
        colorable_windows.go
        colorable_windows_palette.go
    )

    GO_TEST_SRCS(
        colorable_windows_bench_test.go
        colorable_windows_console_test.go
        colorable_windows_constructor_test.go
        colorable_windows_cursor_test.go
        colorable_windows_escape_test.go
        colorable_windows_palette_test.go
        colorable_windows_params_test.go
        colorable_windows_reset_test.go
        colorable_windows_syscall_test.go
        colorable_windows_title_test.go
    )
ENDIF()

IF (OS_ANDROID)
    SRCS(
        colorable_others.go
    )
ENDIF()

IF (OS_EMSCRIPTEN)
    SRCS(
        colorable_others.go
    )
ENDIF()

END()

RECURSE(
    gotest
)
