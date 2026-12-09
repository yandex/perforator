GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v1.96.1)

GO_SKIP_TESTS(
    TestTakeFromIdleWriteListChecked
    TestClient_CallOptions
    # flaky
)

SRCS(
    batch.go
    channel_finder.go
    client.go
    dcp_metrics.go
    doc.go
    dynamic_channel_pool.go
    endpoint_client_cache.go
    endpoint_latency_registry.go
    endpoint_lifecycle_manager.go
    endpoint_overload_cooldown.go
    errors.go
    ewma_latency_tracker.go
    grpc_client.go
    grpc_dp.go
    key.go
    key_range_cache.go
    key_recipe.go
    key_recipe_cache.go
    location_aware_client.go
    location_endpoint.go
    location_router.go
    metrics.go
    metrics_monitoring_exporter.go
    mutation.go
    ot_metrics.go
    pdml.go
    power_of_two_replica_selector.go
    protoutils.go
    read.go
    request_id_header.go
    retry.go
    retry_override.go
    row.go
    session.go
    sessionclient.go
    ssformat.go
    statement.go
    stats.go
    timestampbound.go
    trace.go
    transaction.go
    value.go
    vtproto_stream_disabled.go
)

GO_TEST_SRCS(
    autotagging_test.go
    # batch_test.go
    batch_write_test.go
    # client_benchmarks_test.go
    # client_context_test.go
    client_metrics_test.go
    # client_test.go
    cmp_test.go
    dynamic_channel_pool_test.go
    endpoint_authority_test.go
    endpoint_client_cache_test.go
    endpoint_latency_registry_goroutine_test.go
    endpoint_latency_registry_test.go
    endpoint_lifecycle_manager_test.go
    endpoint_overload_cooldown_test.go
    errors_test.go
    ewma_latency_tracker_test.go
    finder_golden_test.go
    # integration_test.go
    key_range_cache_test.go
    key_recipe_cache_test.go
    key_recipe_parsing_test.go
    key_recipe_test.go
    # key_test.go
    location_aware_client_test.go
    location_router_test.go
    metric_monitoring_exporter_test.go
    # metrics_test.go
    mock_server_helpers_test.go
    mocks_test.go
    # mutation_test.go
    # oc_test.go
    # pdml_test.go
    power_of_two_replica_selector_test.go
    range_cache_golden_test.go
    # read_test.go
    recipe_golden_test.go
    # regression_test.go
    # request_id_header_test.go
    response_headers_test.go
    retry_override_test.go
    retry_test.go
    # row_test.go
    # session_test.go
    # sessionclient_test.go
    ssformat_test.go
    # statement_test.go
    timestampbound_test.go
    trace_test.go
    # transaction_test.go
    # value_benchmarks_test.go
    value_scan_test.go
    # value_test.go
    vtproto_deps_test.go
    vtproto_stream_disabled_test.go
)

GO_XTEST_SRCS(examples_test.go)

END()

RECURSE(
    adapter
    admin
    apiv1
    executor
    gotest
    internal
    omni
    spannertest
    spansql
    test
    testdata
)
