GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v0.13.2)

SRCS(
    analysis.go
    cache.go
    check.go
    constraints.go
    debug.go
    diagnostics.go
    errors.go
    filemap.go
    filterer.go
    fs_memoized.go
    fs_overlay.go
    imports.go
    keys.go
    load.go
    parse.go
    parse_cache.go
    pkg.go
    port.go
    session.go
    snapshot.go
    symbols.go
    view.go
    workspace.go
)

IF (OS_DARWIN)
    SRCS(
        os_darwin.go
    )
ENDIF()

IF (OS_WINDOWS)
    SRCS(
        os_windows.go
    )
ENDIF()

END()

RECURSE(
    metadata
    methodsets
    parsego
    typerefs
    xrefs
)
