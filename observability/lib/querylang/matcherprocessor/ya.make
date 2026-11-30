GO_LIBRARY()

ALL_GO_SRCS()

GO_XTEST_SRCS(glob_replacing_test.go)

END()

RECURSE(
    gotest
)
