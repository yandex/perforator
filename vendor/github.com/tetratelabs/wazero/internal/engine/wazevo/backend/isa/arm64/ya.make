GO_LIBRARY()

LICENSE(Apache-2.0)

VERSION(v1.12.0)

SRCS(
    abi.go
    abi_entry_preamble.go
    abi_go_call.go
    cond.go
    instr.go
    instr_encoding.go
    lower_constant.go
    lower_instr.go
    lower_instr_operands.go
    lower_mem.go
    machine.go
    machine_pro_epi_logue.go
    machine_regalloc.go
    machine_relocation.go
    reg.go
    unwind_stack.go
)

IF (ARCH_ARM64)
    SRCS(
        abi_entry_arm64.go
        abi_entry_arm64.s
    )
ENDIF()

END()
