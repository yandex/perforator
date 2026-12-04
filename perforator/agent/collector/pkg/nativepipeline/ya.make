GO_LIBRARY()

PEERDIR(
    perforator/agent/collector/nativepipeline
    perforator/agent/collector/pkg/profileresult
    perforator/lib/profile/c
    perforator/pkg/profile/bundle
)

CGO_SRCS(
    pipeline_cgo.go
    runtime_cgo.go
    state_cgo.go
)

SRCS(
    process_listener.go
    runtime.go
)

END()

RECURSE(
    runtimewriter
)
