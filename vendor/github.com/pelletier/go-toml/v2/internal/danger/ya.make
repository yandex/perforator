GO_LIBRARY()

LICENSE(MIT)

VERSION(v2.2.4)

SRCS(
    danger.go
    typeid.go
)

GO_XTEST_SRCS(danger_test.go)

END()

RECURSE(
    gotest
)
