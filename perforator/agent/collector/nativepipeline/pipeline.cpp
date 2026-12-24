#include "pipeline.h"

#include "pipeline.hpp"

#include "signals.h"

#include <perforator/lib/profile/c/error.hpp>
#include <perforator/lib/profile/profile.h>

#include <util/generic/function_ref.h>
#include <util/generic/hash_set.h>
#include <util/generic/scope.h>
#include <util/generic/strbuf.h>
#include <util/generic/vector.h>
#include <util/generic/yexception.h>

#include <algorithm>
#include <array>
#include <cerrno>
#include <chrono>
#include <cstdlib>
#include <exception>
#include <memory>
#include <optional>
#include <utility>

#include <linux/perf_event.h>
#include <unistd.h>

extern "C" char* PerforatorGoObserveNativeProcessSample(
    uint64_t,
    uint32_t,
    uint64_t,
    uint8_t
) __attribute__((weak));

namespace NPerforator::NAgent::NNativePipeline {
namespace {

using namespace NWire;

constexpr int PollTimeoutMs = 250;

struct TPerfSampleRaw {
    perf_event_header Header;
    ui32 Size;
    ui8 Data[];
};

struct TPerfSampleLost {
    perf_event_header Header;
    ui64 Id;
    ui64 Lost;
};

std::unique_ptr<NPerfBuffer::TPerfBuffer> CreatePerfBuffer(
    const TPerforatorNativePipelineConfig& config,
    NPerfBuffer::TRecordCallback callback,
    void* context
)
{
    Y_ENSURE(config.SamplesMapFd >= 0, "invalid samples map fd");
    Y_ENSURE(config.PerfBufferPerCpuSize != 0, "perf buffer size must be non-zero");
    Y_ENSURE(config.PerfBufferWatermark <= config.PerfBufferPerCpuSize, "invalid perf buffer watermark");
    const long pageSize = sysconf(_SC_PAGESIZE);
    Y_ENSURE(pageSize > 0, "failed to resolve system page size");
    const size_t pages = NPerfBuffer::PageCountForBufferSize(config.PerfBufferPerCpuSize, pageSize);
    perf_event_attr attr{};
    attr.size = sizeof(attr);
    attr.config = PERF_COUNT_SW_BPF_OUTPUT;
    attr.type = PERF_TYPE_SOFTWARE;
    attr.sample_type = PERF_SAMPLE_RAW;
    attr.sample_period = 1;
    attr.watermark = config.PerfBufferWatermark != 0;
    if (attr.watermark) {
        attr.wakeup_watermark = config.PerfBufferWatermark;
    } else {
        attr.wakeup_events = 1;
    }
    return std::make_unique<NPerfBuffer::TPerfBuffer>(config.SamplesMapFd, pages, attr, callback, context);
}

TPerforatorStringView View(TStringBuf value) {
    return {.Data = value.data(), .Size = value.size()};
}

TVector<TPerforatorStringView> Views(const TVector<TString>& values) {
    TVector<TPerforatorStringView> result;
    result.reserve(values.size());
    for (const auto& value : values) {
        result.push_back(View(value));
    }
    return result;
}

template <typename TStringType>
TVector<TString> SortedValues(const THashSet<TStringType>& values) {
    TVector<TString> result{values.begin(), values.end()};
    std::sort(result.begin(), result.end());
    return result;
}

struct TProfileMetadata {
    TVector<TString> BuildIds;
    TVector<TString> Envs;
    TVector<TString> EventTypes;
    TVector<TString> SignalTypes;
    i64 StartTimestampNanos = 0;
    i64 EndTimestampNanos = 0;
};

TProfileMetadata ExtractProfileMetadata(const NProto::NProfile::Profile& proto) {
    const NProfile::TProfile profile{&proto};
    THashSet<TStringBuf> buildIds, signals;
    THashSet<TString> envs;
    for (const auto binary : profile.Binaries()) {
        if (const auto id = binary.GetBuildId().View(); !id.empty()) {
            buildIds.emplace(id);
        }
    }
    for (const auto label : profile.Labels()) {
        if (!label.IsString()) {
            continue;
        }
        const auto key = label.GetKey().View();
        const auto value = label.GetString().View();
        if (key.StartsWith("env:")) {
            envs.emplace(TString{key.SubString(4, key.size() - 4)} + "=" + value);
        } else if (key == "signal:name" && !value.empty()) {
            signals.emplace(value);
        }
    }
    TProfileMetadata result{
        .BuildIds = {buildIds.begin(), buildIds.end()},
        .Envs = SortedValues(envs),
        .SignalTypes = SortedValues(signals),
        .StartTimestampNanos = static_cast<i64>(
            static_cast<ui64>(proto.metadata().timestamp().seconds()) * 1'000'000'000 +
            proto.metadata().timestamp().nanos()
        ),
    };
    result.EndTimestampNanos = static_cast<i64>(static_cast<ui64>(result.StartTimestampNanos) + proto.metadata().duration_nanoseconds());
    for (const auto type : profile.ValueTypes()) {
        result.EventTypes.push_back(TString{type.GetType().View()} + "." + type.GetUnit().View());
    }
    return result;
}

struct TProfileExport {
    TVector<TStringLabel> TargetLabels;
    TString Bytes;
    TProfileMetadata Metadata;
    TVector<TPerforatorStringView> BuildIds;
    TVector<TPerforatorStringView> Envs;
    TVector<TPerforatorStringView> EventTypes;
    TVector<TPerforatorStringView> SignalTypes;
    TVector<TPerforatorStringLabel> Labels;
    TVector<TPerforatorPIDSampleCount> PIDSampleCounts;

    TPerforatorNativeProfile Encode(TCompletedProfile profile) {
        Bytes = profile.Profile.SerializeAsStringOrThrow();
        Metadata = ExtractProfileMetadata(profile.Profile);
        TargetLabels = std::move(profile.TargetLabels);
        BuildIds = Views(Metadata.BuildIds);
        Envs = Views(Metadata.Envs);
        EventTypes = Views(Metadata.EventTypes);
        SignalTypes = Views(Metadata.SignalTypes);
        Labels.reserve(TargetLabels.size());
        for (const auto& label : TargetLabels) {
            Labels.push_back({.Key = View(label.Key), .Value = View(label.Value)});
        }
        PIDSampleCounts.reserve(profile.PIDSampleCounts.size());
        for (const auto& [pid, count] : profile.PIDSampleCounts) {
            PIDSampleCounts.push_back({.Pid = pid, .SampleCount = count});
        }
        return {
            .TargetId = profile.TargetId,
            .Body = View(Bytes),
            .TargetLabels = Labels.data(),
            .TargetLabelCount = Labels.size(),
            .BuildIds = BuildIds.data(),
            .BuildIdCount = BuildIds.size(),
            .Envs = Envs.data(),
            .EnvCount = Envs.size(),
            .EventTypes = EventTypes.data(),
            .EventTypeCount = EventTypes.size(),
            .SignalTypes = SignalTypes.data(),
            .SignalTypeCount = SignalTypes.size(),
            .SampleCount = profile.SampleCount,
            .PIDSampleCounts = PIDSampleCounts.data(),
            .PIDCount = PIDSampleCounts.size(),
            .StartTimestampNanos = Metadata.StartTimestampNanos,
            .EndTimestampNanos = Metadata.EndTimestampNanos,
        };
    }
};

struct TProfileExports : TPerforatorNativeProfiles {
    TVector<TProfileExport> Storage;
    TVector<TPerforatorNativeProfile> Views;
};

void CollectProfiles(
    TPerforatorNativeProfiles** output,
    TFunctionRef<void(TVector<TCompletedProfile>&)> collect
)
{
    Y_ENSURE(output, "expected a non-null native profile output");
    *output = nullptr;
    TVector<TCompletedProfile> profiles;
    std::exception_ptr error;
    try {
        collect(profiles);
    } catch (...) {
        error = std::current_exception();
    }
    if (profiles.empty()) {
        if (error) {
            std::rethrow_exception(error);
        }
        return;
    }
    auto exported = std::make_unique<TProfileExports>();
    exported->Storage.resize(profiles.size());
    exported->Views.reserve(profiles.size());
    for (size_t i = 0; i < profiles.size(); ++i) {
        const auto targetId = profiles[i].TargetId;
        try {
            exported->Views.push_back(exported->Storage[i].Encode(std::move(profiles[i])));
        } catch (...) {
            exported->Views.push_back({.TargetId = targetId});
            ++exported->ProfileExportFailures;
        }
    }
    exported->Profiles = exported->Views.data();
    exported->Count = exported->Views.size();
    *output = exported.release();
    if (error) {
        std::rethrow_exception(error);
    }
}

} // namespace

TPipeline::TPipeline(
    TStateStore& state,
    const TPerforatorNativePipelineConfig& config,
    TNowFunction now,
    TMonotonicClockConverter::TClockReader readClock
)
    : State_{state}
    , LanguageFrameSizes_{std::to_array(config.LanguageFrameSizes)}
    , RuntimeResolver_{config.RuntimeResolverHandle}
    , Now_{now}
    , Processor_{
        RuntimeResolver_,
        Stats_,
        {
            .FlushInterval = std::chrono::nanoseconds{config.FlushIntervalNanos},
            .TraceWallTime = config.TraceWallTime != 0,
            .TraceLbr = config.TraceLbr != 0,
            .TraceSignals = config.TraceSignals != 0,
            .EmitSampleTimestamps = config.EmitSampleTimestamps != 0,
        },
        [handle = config.ProcessObserverHandle](ui32 pid, ui64 startTime, bool needsRescan) {
            if (PerforatorGoObserveNativeProcessSample) {
                if (auto* error = PerforatorGoObserveNativeProcessSample(handle, pid, startTime, needsRescan)) {
                    Y_DEFER { std::free(error); };
                    ythrow yexception() << error;
                }
            }
        },
        GetSignalName,
        now,
        readClock
    }
{
    Buffer_ = CreatePerfBuffer(config, &TPipeline::OnPerfEvent, this);
}

void TPipeline::Poll(int timeoutMs, TVector<TCompletedProfile>& profiles) {
    CompletedProfiles_ = &profiles;
    Y_DEFER { CompletedProfiles_ = nullptr; };
    if (Retirements_.empty()) {
        CheckReadResult(0, "poll");
        int result = Buffer_->Poll(timeoutMs);
        if (result == -EINTR) {
            result = 0;
        }
        CheckReadResult(result, "poll");
    }
    const auto now = Now_();
    // Sweep quiet CPU rings and check idle profiles on the same cadence.
    if (Retirements_.empty() && now - LastBufferSweep_ < std::chrono::milliseconds(PollTimeoutMs)) {
        return;
    }
    try {
        ConsumePending();
    } catch (...) {
        if (const auto retirementError = FinishRetirements(profiles)) {
            const auto readMessage = CurrentExceptionMessage();
            try {
                std::rethrow_exception(retirementError);
            } catch (...) {
                ythrow yexception() << readMessage << "; retire targets: " << CurrentExceptionMessage();
            }
        }
        throw;
    }
    if (const auto error = FinishRetirements(profiles)) {
        std::rethrow_exception(error);
    }
    LastBufferSweep_ = now;
    Processor_.FlushExpired(*Targets_, now, profiles);
}

void TPipeline::ConsumePending() {
    CheckReadResult(0, "consume");
    CheckReadResult(Buffer_->Consume(), "consume");
}

void TPipeline::Drain(TVector<TCompletedProfile>& profiles) {
    CompletedProfiles_ = &profiles;
    Draining_ = true;
    Y_DEFER {
        Draining_ = false;
        CompletedProfiles_ = nullptr;
    };
    std::exception_ptr consumeError;
    TString consumeMessage;
    try {
        ConsumePending();
    } catch (...) {
        consumeError = std::current_exception();
        consumeMessage = CurrentExceptionMessage();
    }
    try {
        FlushAll(profiles);
    } catch (...) {
        if (consumeError) {
            ythrow yexception()
                << "native pipeline drain failed: consume: " << consumeMessage
                << "; flush: " << CurrentExceptionMessage();
        }
        throw;
    }
    if (consumeError) {
        std::rethrow_exception(consumeError);
    }
}

void TPipeline::FlushAll(TVector<TCompletedProfile>& profiles) {
    const auto retirementError = FinishRetirements(profiles);
    try {
        Processor_.Flush(*Targets_, profiles);
    } catch (...) {
        if (!retirementError) {
            throw;
        }
        const auto flushMessage = CurrentExceptionMessage();
        try {
            std::rethrow_exception(retirementError);
        } catch (...) {
            ythrow yexception()
                << "retire targets: " << CurrentExceptionMessage()
                << "; flush: " << flushMessage;
        }
    }
    if (retirementError) {
        std::rethrow_exception(retirementError);
    }
}

void TPipeline::ReplaceTargets(const TPerforatorTargetSnapshot& snapshot, bool tentative) {
    const auto now = MonotonicNowNanos();
    auto next = TProfilingTargetState::FromSnapshot(snapshot, *Targets_, now);

    for (const auto& retirement : Retirements_) {
        for (const auto* target : retirement.RemovedTargets) {
            Y_ENSURE(!next->Contains(target->Id), "profiling target is still being retired: " << target->Id);
        }
    }

    THashSet<const TProfilingTarget*> removed;
    for (const auto& [id, target] : Targets_->ById) {
        if (!next->Contains(id)) {
            removed.insert(target.get());
        }
    }
    // Keep the previous snapshot until the source update succeeds, even for a pure addition.
    if (tentative || !removed.empty()) {
        Retirements_.push_back({
            .StoppedAtNanos = now,
            .Targets = Targets_,
            .PerfEvents = removed.empty() ? nullptr : State_.Snapshot().Global.PerfEvents,
            .RemovedTargets = std::move(removed),
        });
    }
    Targets_ = std::move(next);
}

void TPipeline::FinishTargetUpdate(bool commit) noexcept {
    auto& previous = Retirements_.back();
    if (!commit) {
        Targets_ = std::move(previous.Targets);
    }
    if (!commit || previous.RemovedTargets.empty()) {
        Retirements_.pop_back();
    }
}

std::exception_ptr TPipeline::FinishRetirements(TVector<TCompletedProfile>& profiles) {
    std::exception_ptr error;
    for (const auto& retirement : Retirements_) {
        for (const auto* target : retirement.RemovedTargets) {
            if (target->Pending) {
                Processor_.DiscardTarget(target->Id);
                continue;
            }
            try {
                Processor_.FinishTarget(target->Id, profiles);
            } catch (...) {
                if (!error) {
                    error = std::current_exception();
                }
            }
        }
    }
    Retirements_.clear();
    return error;
}

TPerforatorNativePipelineStats TPipeline::GetStats() const {
    return Processor_.GetStats();
}

bool TPipeline::OnPerfEvent(void* context, int, const perf_event_header* event) noexcept {
    auto* self = static_cast<TPipeline*>(context);
    try {
        if (event->type == PERF_RECORD_SAMPLE) {
            if (event->size < sizeof(TPerfSampleRaw)) {
                ++self->Stats_.SamplesMalformed;
                return !self->CallbackError_;
            }
            const auto* raw = reinterpret_cast<const TPerfSampleRaw*>(event);
            if (raw->Size > event->size - sizeof(TPerfSampleRaw)) {
                ++self->Stats_.SamplesMalformed;
                return !self->CallbackError_;
            }
            const TStringBuf record{reinterpret_cast<const char*>(raw->Data), raw->Size};
            std::optional<TRawSample> sample;
            try {
                sample.emplace(TRawSample::Parse(record));
            } catch (const yexception&) {
                ++self->Stats_.SamplesMalformed;
                return !self->CallbackError_;
            }
            for (size_t i = 0; i < sample->LanguageSectionCount(); ++i) {
                const auto& section = sample->LanguageSectionAt(i);
                if (section.ElementSize() != self->LanguageFrameSizes_[section.Language()]) {
                    ++self->Stats_.SamplesMalformed;
                    return !self->CallbackError_;
                }
            }
            ++self->Stats_.SampleRecordsParsed;
            self->Stats_.BpfRuntimeNanos += sample->Header().runtime;
            ui64 processedTargets = 0;
            Y_DEFER {
                self->RecordSampleProcessingLatency(
                    sample->Header(),
                    processedTargets
                );
            };
            auto state = self->State_.Snapshot();
            const auto* targets = self->Targets_.get();
            const THashSet<const TProfilingTarget*>* removedTargets = nullptr;
            if (!self->Retirements_.empty()) {
                // Both the removal and BPF collection times use CLOCK_MONOTONIC.
                const auto retirement = std::ranges::lower_bound(
                    self->Retirements_,
                    sample->Header().collection_time,
                    {},
                    &TTargetRetirement::StoppedAtNanos
                );
                if (retirement != self->Retirements_.end()) {
                    targets = retirement->Targets.get();
                    state.Global.PerfEvents = retirement->PerfEvents;
                    removedTargets = &retirement->RemovedTargets;
                }
            }
            self->Processor_.ProcessSample(
                *sample,
                std::move(state),
                *targets,
                *self->CompletedProfiles_,
                processedTargets,
                self->Draining_,
                removedTargets,
                removedTargets ? self->Targets_.get() : nullptr
            );
        } else if (event->type == PERF_RECORD_LOST) {
            if (event->size < sizeof(TPerfSampleLost)) {
                ++self->Stats_.SamplesMalformed;
                return !self->CallbackError_;
            }
            self->Stats_.SamplesLost += reinterpret_cast<const TPerfSampleLost*>(event)->Lost;
        } else {
            ++self->Stats_.SamplesMalformed;
        }
        return !self->CallbackError_;
    } catch (...) {
        if (!self->CallbackError_) {
            self->CallbackError_ = std::current_exception();
        }
        return false;
    }
}

ui64 TPipeline::MonotonicNowNanos() const {
    return std::chrono::duration_cast<std::chrono::nanoseconds>(Now_().time_since_epoch()).count();
}

void TPipeline::RecordSampleProcessingLatency(const record_sample_header& header, ui64 targetCount) {
    if (targetCount == 0) {
        return;
    }
    const ui64 nowNanos = MonotonicNowNanos();
    if (nowNanos >= header.collection_time) {
        Stats_.SampleProcessingLatencyMillisSum += targetCount * ((nowNanos - header.collection_time) / 1'000'000);
    }
}

void TPipeline::CheckReadResult(int status, const char* operation) {
    auto error = std::exchange(CallbackError_, {});
    if (status < 0) {
        if (error) {
            try {
                std::rethrow_exception(error);
            } catch (...) {
                ythrow yexception() << "native perf buffer " << operation << " failed: errno " << -status
                    << "; sample: " << CurrentExceptionMessage();
            }
        }
        ythrow yexception() << "native perf buffer " << operation << " failed: errno " << -status;
    }
    if (error) {
        std::rethrow_exception(error);
    }
}

namespace {

TPipeline* UnwrapPipeline(TPerforatorNativePipeline pipeline) {
    return static_cast<TPipeline*>(pipeline);
}

} // anonymous namespace
} // namespace NPerforator::NAgent::NNativePipeline

namespace NPerforator::NAgent::NNativePipeline {
using namespace NPerforator::NProfile::NCWrapper;

extern "C" {

TPerforatorError PerforatorNativePipelineCreate(
    TPerforatorNativeState state,
    const TPerforatorNativePipelineConfig* config,
    TPerforatorNativePipeline* result
)
{
    return InterceptExceptions([&] {
        Y_ENSURE(result, "expected a non-null native pipeline output pointer");
        *result = nullptr;
        Y_ENSURE(state, "expected a non-null native state");
        Y_ENSURE(config, "expected a non-null native pipeline config");
        *result = new TPipeline{
            *UnwrapState(state),
            *config,
        };
    });
}

void PerforatorNativePipelineDispose(TPerforatorNativePipeline pipeline) {
    delete UnwrapPipeline(pipeline);
}

void PerforatorNativeProfilesDispose(TPerforatorNativeProfiles* profiles) {
    delete static_cast<TProfileExports*>(profiles);
}

TPerforatorError PerforatorNativePipelineReplaceTargets(
    TPerforatorNativePipeline pipeline,
    const TPerforatorTargetSnapshot* snapshot,
    uint8_t tentative
)
{
    return InterceptExceptions([&] {
        Y_ENSURE(pipeline, "expected a non-null native pipeline");
        Y_ENSURE(snapshot, "expected a non-null target snapshot");
        UnwrapPipeline(pipeline)->ReplaceTargets(*snapshot, tentative);
    });
}

void PerforatorNativePipelineFinishTargetUpdate(TPerforatorNativePipeline pipeline, uint8_t commit) {
    UnwrapPipeline(pipeline)->FinishTargetUpdate(commit);
}

TPerforatorError PerforatorNativePipelinePoll(
    TPerforatorNativePipeline pipeline,
    TPerforatorNativeProfiles** profiles
)
{
    return InterceptExceptions([&] {
        CollectProfiles(profiles, [&](auto& completed) {
            Y_ENSURE(pipeline, "expected a non-null native pipeline");
            UnwrapPipeline(pipeline)->Poll(PollTimeoutMs, completed);
        });
    });
}

TPerforatorError PerforatorNativePipelineDrain(
    TPerforatorNativePipeline pipeline,
    TPerforatorNativeProfiles** profiles
)
{
    return InterceptExceptions([&] {
        CollectProfiles(profiles, [&](auto& completed) {
            Y_ENSURE(pipeline, "expected a non-null native pipeline");
            UnwrapPipeline(pipeline)->Drain(completed);
        });
    });
}

TPerforatorError PerforatorNativePipelineGetStats(
    TPerforatorNativePipeline pipeline,
    TPerforatorNativePipelineStats* result
)
{
    return InterceptExceptions([&] {
        Y_ENSURE(pipeline, "expected a non-null native pipeline");
        Y_ENSURE(result, "expected a non-null native pipeline stats pointer");
        *result = UnwrapPipeline(pipeline)->GetStats();
    });
}

} // extern "C"
} // namespace NPerforator::NAgent::NNativePipeline
