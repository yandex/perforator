GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v1.39.1-0.20260819172001-e6e3fd93e4be)

SRCS(
    datadog.pb.go
    datadog.pb.validate.go
    dynamic_ot.pb.go
    dynamic_ot.pb.validate.go
    http_tracer.pb.go
    http_tracer.pb.validate.go
    lightstep.pb.go
    lightstep.pb.validate.go
    opentelemetry.pb.go
    opentelemetry.pb.validate.go
    service.pb.go
    service.pb.validate.go
    skywalking.pb.go
    skywalking.pb.validate.go
    trace.pb.go
    trace.pb.validate.go
    xray.pb.go
    xray.pb.validate.go
    zipkin.pb.go
    zipkin.pb.validate.go
)

END()
