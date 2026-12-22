GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v1.12.0)

SRCS(
    const_expr.go
    counts.go
    engine.go
    exception.go
    func_validation.go
    function_definition.go
    global.go
    gofunc.go
    host.go
    instruction.go
    memory.go
    memory_definition.go
    module.go
    module_instance.go
    module_instance_lookup.go
    store.go
    store_module_list.go
    table.go
)

END()

RECURSE(
    binary
)
