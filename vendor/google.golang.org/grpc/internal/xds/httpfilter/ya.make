GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v1.85.0)

ALL_GO_TEST_SRCS()

SRCS(
    extconfig.go
    httpfilter.go
)

END()

RECURSE(
    ext_authz
    extproc
    fault
    gcp_authn
    gotest
    rbac
    router
)
