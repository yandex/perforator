GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v0.24.1-0.20261001053825-dbc26066f70a)

SRCS(
    retry.go
)

GO_TEST_SRCS(retry_test.go)

IF (OS_LINUX)
    SRCS(
        retry_linux.go
    )

    GO_TEST_SRCS(retry_linux_test.go)
ENDIF()

IF (OS_ANDROID)
    SRCS(
        retry_linux.go
    )

    GO_TEST_SRCS(retry_linux_test.go)
ENDIF()

END()

RECURSE(
    gotest
)
