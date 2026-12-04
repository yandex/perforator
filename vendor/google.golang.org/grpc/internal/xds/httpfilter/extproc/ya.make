GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v1.85.0)

GO_UNUSED_TEST_SRCS(ext_proc_ext_test.go)

ALL_GO_SRCS()

GO_TEST_SRCS(config_test.go)

END()

RECURSE(
    gotest
    internal
)
