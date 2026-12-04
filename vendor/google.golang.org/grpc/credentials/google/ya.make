GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v1.85.0)

SRCS(
    gcp_service_account_identity_credentials.go
    google.go
    idtoken.go
    xds.go
)

GO_TEST_SRCS(
    google_test.go
    idtoken_test.go
    xds_test.go
)

END()

RECURSE(
    gotest
    internal
)
