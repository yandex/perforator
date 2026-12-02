GO_LIBRARY()

SRCS(
    access.go
    banned_users.go
    config.go
    debuginfod.go
    merge.go
    methods.go
    microscope.go
    pgo.go
    render.go
    server.go
    services.go
    tasks.go
)

GO_TEST_SRCS(tasks_test.go)

IF (OPENSOURCE)
    SRCS(
        auth.go
    )
ELSE()
    SRCS(
        auth_yandex.go
    )
ENDIF()

END()

RECURSE(
    gotest
)
