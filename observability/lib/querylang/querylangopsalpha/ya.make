GO_LIBRARY()

ALL_GO_SRCS()

GO_XTEST_SRCS(
    matching_test.go
    verifier_test.go
)

END()

RECURSE(
    gotest
)
