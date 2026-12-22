GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v1.12.0)

SRCS(
    abi.go
    abi_entry_preamble.go
    abi_go_call.go
    cond.go
    ext.go
    instr.go
    instr_encoding.go
    lower_constant.go
    lower_mem.go
    machine.go
    machine_pro_epi_logue.go
    machine_regalloc.go
    machine_vec.go
    operands.go
    reg.go
    stack.go
)

IF (ARCH_X86_64)
    SRCS(
        abi_entry_amd64.go
        abi_entry_amd64.s
    )
ENDIF()

END()
