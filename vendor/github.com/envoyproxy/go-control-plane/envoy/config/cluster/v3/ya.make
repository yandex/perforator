GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v1.39.1-0.20260819172001-e6e3fd93e4be)

SRCS(
    circuit_breaker.pb.go
    circuit_breaker.pb.validate.go
    cluster.pb.go
    cluster.pb.validate.go
    filter.pb.go
    filter.pb.validate.go
    outlier_detection.pb.go
    outlier_detection.pb.validate.go
)

END()
