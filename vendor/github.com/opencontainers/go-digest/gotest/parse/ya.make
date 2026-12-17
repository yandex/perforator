GO_TEST()

LICENSE(Apache-2.0)

VERSION(v1.0.1-0.20261015205711-63db54280247)

# TestParseDigest imports testdigest, which imports this package (YMAKE-102).
GO_TEST_SRCS(../../digest_test.go)

END()
