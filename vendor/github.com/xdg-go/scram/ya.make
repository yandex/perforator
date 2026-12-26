GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v1.2.0)

SRCS(
    channel_binding.go
    client.go
    client_conv.go
    common.go
    doc.go
    parse.go
    pbkdf2_go124.go
    scram.go
    server.go
    server_conv.go
)

GO_TEST_SRCS(
    channel_binding_constructor_test.go
    channel_binding_test.go
    client_conv_test.go
    common_test.go
    server_conv_test.go
    testdata_test.go
)

GO_XTEST_SRCS(
    doc_test.go
    example_channel_binding_test.go
)

END()

RECURSE(
    gotest
)
