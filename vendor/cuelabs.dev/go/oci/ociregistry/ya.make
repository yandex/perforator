GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v0.0.0-20250304105642-27e071d2c9b1)

ALL_GO_SRCS()

END()

RECURSE(
    internal
    ociauth
    ociclient
    ocifilter
    ocimem
    ociref
    ociserver
)
