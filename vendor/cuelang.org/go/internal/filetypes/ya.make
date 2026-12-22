GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v0.13.2)

SRCS(
    filetypes.go
    tagtype_string.go
    tofile.go
    types.go
    types_gen.go
    util.go
)

GO_EMBED_PATTERN(fileinfo.dat)

GO_EMBED_PATTERN(fromfile.dat)

END()

RECURSE(
    internal
)
