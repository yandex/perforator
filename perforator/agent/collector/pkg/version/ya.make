GO_LIBRARY()

SRCS(version.go)

GO_TEST_SRCS(version_test.go)

END()

RECURSE_FOR_TESTS(gotest)
