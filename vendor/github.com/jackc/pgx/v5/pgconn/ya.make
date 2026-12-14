GO_LIBRARY()

LICENSE(MIT)

VERSION(v5.9.2)

SRCS(
    auth_oauth.go
    auth_scram.go
    config.go
    doc.go
    errors.go
    krb5.go
    pgconn.go
)

GO_TEST_SRCS(
    auth_scram_test.go
    benchmark_private_test.go
    export_test.go
    pgconn_private_test.go
)

GO_XTEST_SRCS(
    benchmark_test.go
    # config_test.go
    errors_test.go
    helper_test.go
    # pgconn_stress_test.go
    # pgconn_test.go
)

IF (OS_LINUX)
    SRCS(
        defaults.go
    )
ENDIF()

IF (OS_DARWIN)
    SRCS(
        defaults.go
    )
ENDIF()

IF (OS_WINDOWS)
    SRCS(
        defaults_windows.go
    )
ENDIF()

IF (OS_ANDROID)
    SRCS(
        defaults.go
    )
ENDIF()

IF (OS_EMSCRIPTEN)
    SRCS(
        defaults.go
    )
ENDIF()

END()

RECURSE(
    ctxwatch
    gotest
    internal
)
