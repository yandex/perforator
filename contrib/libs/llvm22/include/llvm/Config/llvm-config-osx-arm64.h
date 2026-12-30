#pragma once

#include "llvm-config-osx.h"

// Architecture-specific settings from LLVM 22 CMake, without a host OS version.
#undef LLVM_DEFAULT_TARGET_TRIPLE
#define LLVM_DEFAULT_TARGET_TRIPLE "arm64-apple-darwin"
#undef LLVM_HOST_TRIPLE
#define LLVM_HOST_TRIPLE "arm64-apple-darwin"
#undef LLVM_NATIVE_ARCH
#define LLVM_NATIVE_ARCH AArch64
#undef LLVM_NATIVE_ASMPARSER
#define LLVM_NATIVE_ASMPARSER LLVMInitializeAArch64AsmParser
#undef LLVM_NATIVE_ASMPRINTER
#define LLVM_NATIVE_ASMPRINTER LLVMInitializeAArch64AsmPrinter
#undef LLVM_NATIVE_DISASSEMBLER
#define LLVM_NATIVE_DISASSEMBLER LLVMInitializeAArch64Disassembler
#undef LLVM_NATIVE_TARGET
#define LLVM_NATIVE_TARGET LLVMInitializeAArch64Target
#undef LLVM_NATIVE_TARGETINFO
#define LLVM_NATIVE_TARGETINFO LLVMInitializeAArch64TargetInfo
#undef LLVM_NATIVE_TARGETMC
#define LLVM_NATIVE_TARGETMC LLVMInitializeAArch64TargetMC
