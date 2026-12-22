GO_LIBRARY()

LICENSE(MIT)

VERSION(v2.2.4)

SRCS(
    decode.go
    doc.go
    errors.go
    localtime.go
    marshaler.go
    strict.go
    types.go
    unmarshaler.go
)

GO_TEST_SRCS(errors_test.go)

GO_XTEST_SRCS(
    example_text_marshaling_test.go
    fast_test.go
    fuzz_test.go
    localtime_test.go
    marshaler_test.go
    toml_testgen_support_test.go
    toml_testgen_test.go
    unmarshaler_test.go
)

END()

RECURSE(
    # gotest
    internal
    unstable
)
