GO_LIBRARY()

LICENSE(MIT)

VERSION(v2.2.4)

SRCS(
    key.go
    seen.go
    tracker.go
)

GO_TEST_SRCS(seen_test.go)

END()

RECURSE(
    gotest
)
