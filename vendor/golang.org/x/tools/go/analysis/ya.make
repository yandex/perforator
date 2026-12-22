GO_LIBRARY()

LICENSE(BSD-3-Clause)

VERSION(v0.52.0)

SRCS(
    analysis.go
    diagnostic.go
    doc.go
    validate.go
)

END()

RECURSE(
    analysistest
    checker
    internal
    multichecker
    passes
    singlechecker
    suite
    unitchecker
)
