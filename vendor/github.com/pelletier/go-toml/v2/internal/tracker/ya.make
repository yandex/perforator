GO_LIBRARY()

LICENSE(MIT)

VERSION(v2.4.2)

SRCS(
    key.go
    seen.go
    tracker.go
)

GO_TEST_SRCS(
    key_test.go
    seen_test.go
)

END()

RECURSE(
    gotest
)
