GO_LIBRARY()

LICENSE(MIT)

VERSION(v2.4.2)

SRCS(
    decode.go
    decode_fused.go
    doc.go
    errors.go
    localtime.go
    marshaler.go
    strict.go
    types.go
    unmarshaler.go
)

GO_TEST_SRCS(
    decode_test.go
    errors_test.go
    strict_test.go
)

GO_XTEST_SRCS(
    example_text_marshaling_test.go
    fast_test.go
    fuzz_test.go
    localtime_test.go
    marshaler_test.go
    toml_testgen_support_test.go
    toml_testgen_test.go
    unmarshaler_astgeneric_test.go
    unmarshaler_test.go
)

END()

RECURSE(
    # gotest
    internal
    unstable
)
