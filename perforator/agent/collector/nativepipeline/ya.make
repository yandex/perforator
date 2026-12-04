LIBRARY()

SRCS(
    clock.cpp
    pipeline.cpp
    processor.cpp
    profile_accumulator.cpp
    raw_sample.cpp
    runtime.cpp
    signals.cpp
    state.cpp
    wire.cpp
)

PEERDIR(
    contrib/libs/linux-headers
    library/cpp/containers/stack_vector
    library/cpp/int128
    perforator/agent/collector/perfbuffer
    perforator/lib/profile/c
)

END()

RECURSE_FOR_TESTS(
    ut
)
