GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v0.13.2)

SRCS(
    attrs.go
    internal.go
)

END()

RECURSE(
    astinternal
    buildattr
    cli
    cmd
    copy
    core
    cueconfig
    cuedebug
    cueexperiment
    cueimports
    cueversion
    diff
    encoding
    envflag
    filetypes
    golangorgx
    httplog
    mod
    par
    pkg
    source
    task
    types
    value
    vcs
)
