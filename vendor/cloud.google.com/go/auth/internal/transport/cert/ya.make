GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v0.24.1-0.20261001053825-dbc26066f70a)

GO_SKIP_TESTS(TestEnterpriseCertificateProxySource_GetClientCertificateSuccess)

SRCS(
    default_cert.go
    enterprise_cert.go
    secureconnect_cert.go
    workload_cert.go
)

GO_TEST_SRCS(
    enterprise_cert_test.go
    # secureconnect_cert_test.go
    workload_cert_test.go
)

END()

RECURSE(
    cmd
    gotest
)
