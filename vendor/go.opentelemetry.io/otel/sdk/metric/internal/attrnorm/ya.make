GO_LIBRARY()

LICENSE(
    Apache-2.0 AND
    BSD-3-Clause
)

VERSION(v1.45.0)

ALL_GO_SRCS()

ALL_GO_TEST_SRCS()

END()

RECURSE(
    gotest
)
