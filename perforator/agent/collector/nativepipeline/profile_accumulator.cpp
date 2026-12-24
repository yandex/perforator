#include "profile_accumulator.h"

#include <perforator/lib/profile/builder.h>
#include <perforator/lib/profile/well_known.h>
#include <perforator/proto/profile/profile.pb.h>

#include <util/generic/strbuf.h>
#include <util/generic/yexception.h>

#include <cstdint>
#include <cstring>
#include <utility>

namespace NPerforator::NAgent::NNativePipeline {
namespace {

using namespace NPerforator::NProfile;
using TLowLevelProfileBuilder = NPerforator::NProfile::TProfileBuilder;
using NProto::NProfile::WellKnownLabel;

constexpr ui64 KernelAddressAdjustment = 0xffffffffffff0000ull;


TStringBuf Comm(const std::uint8_t (&value)[16]) {
    const auto* begin = reinterpret_cast<const char*>(value);
    const auto* terminator = static_cast<const char*>(std::memchr(begin, '\0', sizeof(value)));
    return {begin, terminator ? static_cast<size_t>(terminator - begin) : sizeof(value)};
}

TSampleTimestamp NormalizeTimestamp(i64 timestampNanos) {
    constexpr i64 NanosPerSecond = 1'000'000'000;
    i64 seconds = timestampNanos / NanosPerSecond;
    i64 nanos = timestampNanos % NanosPerSecond;
    if (nanos < 0) {
        --seconds;
        nanos += NanosPerSecond;
    }
    return {.Seconds = seconds, .NanoSeconds = static_cast<ui32>(nanos)};
}

class TProfileStackWriter {
public:
    explicit TProfileStackWriter(TLowLevelProfileBuilder& builder)
        : Builder_{builder}
    {
    }

    bool AppendStack(
        TLowLevelProfileBuilder::TSimpleSampleKeyBuilder& sampleKeyBuilder,
        const TRuntimeFrameBatch& runtimeFrames,
        TRawSection<std::uint64_t> kernelStack,
        const TKernelSymbolState* kernelSymbols,
        TConstArrayRef<const TMapping*> mappings
    );
    bool AppendLbrStack(
        TLowLevelProfileBuilder::TSimpleSampleKeyBuilder& sampleKeyBuilder,
        TConstArrayRef<TBranchFrame> frames
    );

private:
    TStackFrameId AddKernelFrame(ui64 address, const TKernelSymbolState* symbols);
    TStackFrameId AddNativeFrame(ui64 address, const TMapping* mapping);
    TStackFrameId AddRuntimeFrame(TResolvedFrameView frame);
    TStackFrameId AddFrame(
        ui64 address,
        TStringBuf path,
        TStringBuf buildId,
        bool hasSkewedAddresses,
        TInlineChainId inlineChainId
    );

    TLowLevelProfileBuilder& Builder_;
};

bool TProfileStackWriter::AppendStack(
    TLowLevelProfileBuilder::TSimpleSampleKeyBuilder& sampleKeyBuilder,
    const TRuntimeFrameBatch& runtimeFrames,
    TRawSection<std::uint64_t> kernelStack,
    const TKernelSymbolState* kernelSymbols,
    TConstArrayRef<const TMapping*> mappings
)
{
    bool hasFrames = false;
    const auto unboundFrames = runtimeFrames.GetUnboundLanguageFrames();
    for (size_t i = 0; i < unboundFrames.size(); ++i) {
        const auto frame = unboundFrames[i];
        if (frame.HasData()) {
            sampleKeyBuilder.AddFrame(AddRuntimeFrame(frame));
            hasFrames = true;
        }
    }
    for (size_t i = 0; i < kernelStack.Count(); ++i) {
        const auto address = kernelStack.Read(i);
        if (address) {
            sampleKeyBuilder.AddFrame(AddKernelFrame(address, kernelSymbols));
            hasFrames = true;
        }
    }
    const auto userFrames = runtimeFrames.GetUserFrames();
    for (size_t i = 0; i < userFrames.size(); ++i) {
        const auto frame = userFrames[i];
        if (frame.HasData()) {
            const auto frameId = frame.IsNativeAddress()
                                     ? AddNativeFrame(frame.Address(), mappings[i])
                                     : AddRuntimeFrame(frame);
            sampleKeyBuilder.AddFrame(frameId);
            hasFrames = true;
        }
    }
    return hasFrames;
}

bool TProfileStackWriter::AppendLbrStack(
    TLowLevelProfileBuilder::TSimpleSampleKeyBuilder& sampleKeyBuilder,
    TConstArrayRef<TBranchFrame> frames
)
{
    for (const auto& frame : frames) {
        sampleKeyBuilder.AddFrame(AddNativeFrame(frame.Address, frame.Mapping));
    }
    return !frames.empty();
}

TStackFrameId TProfileStackWriter::AddKernelFrame(ui64 address, const TKernelSymbolState* symbols) {
    const auto symbol = symbols ? symbols->Resolve(address) : TStringBuf{};
    const ui64 profileAddress = !symbol.empty() && symbol != "unknown"
                                    ? KernelAddressAdjustment
                                    : address + KernelAddressAdjustment;
    auto inlineChainId = TInlineChainId::Zero();
    if (!symbol.empty()) {
        auto inlineChainBuilder = Builder_.AddInlineChain();
        auto functionId = Builder_.AddFunction()
            .SetName(symbol)
            .SetSystemName(symbol)
            .Finish();
        inlineChainBuilder.AddLine().SetFunction(functionId).Finish();
        inlineChainId = inlineChainBuilder.Finish();
    }
    return AddFrame(profileAddress, "[kernel]", {}, true, inlineChainId);
}

TStackFrameId TProfileStackWriter::AddNativeFrame(ui64 address, const TMapping* mapping) {
    if (mapping) {
        return AddFrame(address + mapping->Offset - mapping->Begin,
                        mapping->Path, mapping->BuildId, true, TInlineChainId::Zero());
    }
    return AddFrame(address, {}, {}, false, TInlineChainId::Zero());
}

TStackFrameId TProfileStackWriter::AddRuntimeFrame(TResolvedFrameView frame) {
    auto inlineChainId = TInlineChainId::Zero();
    if (frame.SymbolCount()) {
        auto inlineChainBuilder = Builder_.AddInlineChain();
        for (size_t i = 0; i < frame.SymbolCount(); ++i) {
            const auto symbol = frame.Symbol(i);
            const auto name = symbol.Name();
            auto functionBuilder = Builder_.AddFunction()
                .SetName(name)
                .SetSystemName(name)
                .SetFileName(symbol.FileName());
            if (symbol.StartLine()) {
                functionBuilder.SetStartLine(symbol.StartLine());
            }
            auto lineBuilder = inlineChainBuilder.AddLine().SetFunction(functionBuilder.Finish());
            if (symbol.Line()) {
                lineBuilder.SetLine(symbol.Line());
            }
            lineBuilder.Finish();
        }
        inlineChainId = inlineChainBuilder.Finish();
    }
    return AddFrame(frame.Address(), frame.MappingName(), {}, true, inlineChainId);
}

TStackFrameId TProfileStackWriter::AddFrame(
    ui64 address,
    TStringBuf path,
    TStringBuf buildId,
    bool hasSkewedAddresses,
    TInlineChainId inlineChainId
)
{
    TBinaryId binaryId = TBinaryId::Zero();
    if (!path.empty() || !buildId.empty() || hasSkewedAddresses) {
        binaryId = Builder_.AddBinary()
            .SetBuildId(buildId)
            .SetPath(path)
            .SetHasSkewedAddresses(hasSkewedAddresses)
            .Finish();
    }
    return Builder_.AddStackFrame()
        .SetBinary(binaryId)
        .SetAddress(address)
        .SetInlineChain(inlineChainId)
        .Finish();
}

} // namespace

TSampleAccumulator::TSampleAccumulator(
    EProfileOutput output,
    TConstArrayRef<TSampleValueType> valueTypes,
    TProfileOptions options,
    bool emitPerSampleTimestamps
)
    : Output_{output}
    , Options_{std::move(options)}
    , EmitPerSampleTimestamps_{emitPerSampleTimestamps}
{
    ValueTypeIds_.reserve(valueTypes.size());
    for (const auto& type : valueTypes) {
        ValueTypeIds_.push_back(Builder_.AddValueType(type.Kind, type.Unit));
    }
    if (!valueTypes.empty()) {
        Builder_.Metadata().GetProto().set_default_sample_type(*Builder_.AddString(valueTypes.front().Kind));
    }
}

void TSampleAccumulator::Accumulate(
    const TKernelSymbolState* kernelSymbols,
    const TProcessState* process,
    const TRawSample& sample,
    i64 timestampNanos,
    const TRuntimeFrameBatch* runtimeFrames,
    TConstArrayRef<ui64> values,
    const TSampleMetadata& metadata
)
{
    Y_ENSURE(!Finished_, "sample accumulator has already been finished");
    const auto& header = sample.Header();
    if (values.empty()) {
        return;
    }
    Y_ENSURE(values.size() == ValueTypeIds_.size(), "sample values do not match the profile schema");

    const bool isFullStack = Output_ == EProfileOutput::Event;

    auto sampleKeyBuilder = Builder_.AddSimpleSampleKey();
    TProfileStackWriter stackWriter{Builder_};
    const bool hasFrames = isFullStack
                               ? stackWriter.AppendStack(
                                     sampleKeyBuilder,
                                     *runtimeFrames,
                                     sample.KernelStack(),
                                     kernelSymbols,
                                     metadata.UserMappings)
                               : stackWriter.AppendLbrStack(sampleKeyBuilder, metadata.BranchFrames);
    if (!hasFrames) {
        FeedTimestamp(timestampNanos);
        return;
    }

    AddCommonLabels(sampleKeyBuilder, process, sample, metadata);
    if (EmitPerSampleTimestamps_ || (isFullStack && Options_.EnableAbsoluteTimestampLabel)) {
        sampleKeyBuilder.AddLabel(Builder_.AddNumericLabel(GetWellKnownLabelKey(WellKnownLabel::AbsoluteTimestamp), timestampNanos));
    }
    if (header.sample_type == SAMPLE_TYPE_TRACEPOINT_SIGNAL_DELIVER) {
        sampleKeyBuilder.AddLabel(Builder_.AddStringLabel(GetWellKnownLabelKey(WellKnownLabel::SignalName), metadata.SignalName));
    }

    TSampleInfo output{
        .Key = sampleKeyBuilder.Finish(),
    };
    if (EmitPerSampleTimestamps_) {
        output.Timestamp = NormalizeTimestamp(timestampNanos);
    }
    for (size_t i = 0; i < values.size(); ++i) {
        output.Values.push_back({ValueTypeIds_[i], values[i]});
    }
    Builder_.AddSample(output);
    ++Result_.PIDSampleCounts[header.pid];
    ++Result_.SampleCount;
    FeedTimestamp(timestampNanos);
}

TCompletedProfile TSampleAccumulator::Finish() {
    Y_ENSURE(!Finished_, "sample accumulator has already been finished");
    Finished_ = true;
    for (const auto& label : Options_.Labels) {
        Builder_.AddComment(label.Key + ":" + label.Value);
    }

    if (HasTimestampRange_) {
        auto& profileMetadata = Builder_.Metadata().GetProto();
        auto* profileTimestamp = profileMetadata.mutable_timestamp();
        const auto startTimestamp = NormalizeTimestamp(MinTimestampNanos_);
        profileTimestamp->set_seconds(startTimestamp.Seconds);
        profileTimestamp->set_nanos(startTimestamp.NanoSeconds);
        profileMetadata.set_duration_nanoseconds(MaxTimestampNanos_ - MinTimestampNanos_);
    }
    std::move(Builder_).Finish();
    Result_.TargetLabels = std::move(Options_.Labels);
    return std::move(Result_);
}

void TSampleAccumulator::FeedTimestamp(i64 timestampNanos) {
    if (!HasTimestampRange_) {
        HasTimestampRange_ = true;
        MinTimestampNanos_ = timestampNanos;
        MaxTimestampNanos_ = timestampNanos;
    } else {
        MinTimestampNanos_ = Min(MinTimestampNanos_, timestampNanos);
        MaxTimestampNanos_ = Max(MaxTimestampNanos_, timestampNanos);
    }
}

void TSampleAccumulator::AddCommonLabels(
    TLowLevelProfileBuilder::TSimpleSampleKeyBuilder& sampleKeyBuilder,
    const TProcessState* process,
    const TRawSample& sample,
    const TSampleMetadata& metadata
)
{
    const auto& header = sample.Header();
    sampleKeyBuilder.AddLabel(Builder_.AddNumericLabel(GetWellKnownLabelKey(WellKnownLabel::ProcessId), header.pid));
    sampleKeyBuilder.AddLabel(Builder_.AddNumericLabel(GetWellKnownLabelKey(WellKnownLabel::ThreadId), header.tid));
    sampleKeyBuilder.AddLabel(Builder_.AddStringLabel(GetAllWellKnownLabelKeys(WellKnownLabel::ThreadCommand)[1], Comm(header.thread_comm)));
    sampleKeyBuilder.AddLabel(Builder_.AddStringLabel(GetWellKnownLabelKey(WellKnownLabel::ProcessCommand), Comm(header.process_comm)));
    sampleKeyBuilder.AddLabel(Builder_.AddStringLabel(GetWellKnownLabelKey(WellKnownLabel::ThreadCommand), Comm(header.thread_comm)));

    sampleKeyBuilder.AddLabel(Builder_.AddStringLabel(GetWellKnownLabelKey(WellKnownLabel::Cgroup), metadata.ParentCgroup));

    if (Options_.EnableInnermostPidns) {
        sampleKeyBuilder.AddLabel(Builder_.AddNumericLabel(GetWellKnownLabelKey(WellKnownLabel::InnermostPidnsThreadId), header.innermost_pidns_tid));
        sampleKeyBuilder.AddLabel(Builder_.AddNumericLabel(GetWellKnownLabelKey(WellKnownLabel::InnermostPidnsProcessId), header.innermost_pidns_pid));
    }

    const auto& names = metadata.CgroupNames;
    const auto workloadKey = GetWellKnownLabelKey(WellKnownLabel::Workload);
    for (size_t i = names.size(); i != 0; --i) {
        if (i == names.size() && metadata.Workload) {
            sampleKeyBuilder.AddLabel(Builder_.AddStringLabel(workloadKey, metadata.Workload->ServiceName));
            sampleKeyBuilder.AddLabel(Builder_.AddStringLabel(workloadKey, metadata.Workload->ContainerName));
        } else {
            const auto name = names[i - 1];
            sampleKeyBuilder.AddLabel(Builder_.AddStringLabel(workloadKey, name.empty() ? "<unknown cgroup>" : name));
        }
    }
    if (process) {
        for (const auto& environment : process->Environment) {
            sampleKeyBuilder.AddLabel(Builder_.AddStringLabel(environment.Key, environment.Value));
        }
    }
    for (const auto& label : metadata.TLSLabels) {
        sampleKeyBuilder.AddLabel(Builder_.AddStringLabel(label.Key, label.Value));
    }
}

} // namespace NPerforator::NAgent::NNativePipeline
