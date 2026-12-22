GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v0.13.2)

ALL_GO_SRCS()

END()

RECURSE(
    counter
    crashmonitor
    internal
    upload
)
