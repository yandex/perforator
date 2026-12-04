#include "processor.h"

#include <library/cpp/int128/int128.h>

#include <util/generic/yexception.h>
#include <util/string/cast.h>

#include <array>
#include <chrono>
#include <limits>
#include <new>
#include <ranges>
#include <tuple>
#include <utility>

#include <linux/perf_event.h>

namespace NPerforator::NAgent::NNativePipeline {
namespace {

using namespace NWire;

ui64 ScalePerfCounterDelta(const perf_event_value& delta) {
    const ui64 counter = delta.counter;
    const ui64 enabled = delta.enabled;
    const ui64 running = delta.running;
    const ui128 product = ui128{counter} * enabled;
    // Match the Go consumer's overflow sentinel and preserve the value bits otherwise.
    if (GetHigh(product) >= running) {
        return std::numeric_limits<i64>::max();
    }
    return GetLow(product / running);
}

std::optional<TStringBuf> FormatTLSValue(
    const thread_local_variable_collect_result& variable,
    char (&number)[std::numeric_limits<ui64>::digits10 + 1]
)
{
    switch (variable.type) {
        case THREAD_LOCAL_UINT64_TYPE:
            return TStringBuf{number, ToString(variable.value.number, number, sizeof(number))};
        case THREAD_LOCAL_STRING_TYPE:
            if (variable.value.string.len > sizeof(variable.value.string.string)) {
                return std::nullopt;
            }
            return TStringBuf{variable.value.string.string, variable.value.string.len};
        default:
            return std::nullopt;
    }
}

TRuntimeFrameBatch ResolveRuntimeFrames(const TRawSample& sample, IRuntimeResolver& resolver) {
    const auto nativeStack = sample.UserStack();
    TVector<ui64> nativeAddresses;
    nativeAddresses.reserve(nativeStack.Count());
    bool hasNonzeroNativeAddresses = false;
    for (size_t i = 0; i < nativeStack.Count(); ++i) {
        const auto address = nativeStack.Read(i);
        nativeAddresses.push_back(address);
        hasNonzeroNativeAddresses |= address != 0;
    }

    const size_t languageCount = sample.LanguageSectionCount();
    if (!hasNonzeroNativeAddresses && languageCount == 0) {
        return {};
    }

    std::array<TPerforatorLanguageSection, PERFORATOR_LANGUAGE_COUNT> languageSections{};
    for (size_t i = 0; i < languageCount; ++i) {
        const auto& section = sample.LanguageSectionAt(i);
        languageSections[i] = {
            .Data = section.Element(0).data(),
            .Size = section.Count() * section.ElementSize(),
            .FrameSize = static_cast<ui16>(section.ElementSize()),
            .Language = static_cast<EPerforatorLanguage>(section.Language()),
        };
    }
    return resolver.ResolveRuntimeFrames({
        .Key = {.Pid = sample.Header().pid, .StartTime = sample.Header().starttime},
        .NativeStack = nativeAddresses.data(),
        .NativeStackSize = nativeAddresses.size(),
        .Languages = languageSections.data(),
        .LanguagesSize = languageCount,
    });
}

} // namespace

bool TProfileProcessor::TProfileKey::operator<(const TProfileKey& other) const {
    return std::tie(ProfileName, SampleKind, SampleUnit, OutputKind, IncludeWallTime) <
           std::tie(other.ProfileName, other.SampleKind, other.SampleUnit, other.OutputKind, other.IncludeWallTime);
}

TProfileProcessor::TProfileProcessor(
    TStateStore& state,
    IRuntimeResolver& runtimeResolver,
    TPerforatorNativePipelineStats& stats,
    const TProfileProcessorConfig& config,
    TProcessObserver observeProcess,
    TSignalNameResolver signalName,
    TNowFunction now,
    TMonotonicClockConverter::TClockReader readClock
)
    : State_{state}
    , RuntimeResolver_{runtimeResolver}
    , Stats_{stats}
    , FlushInterval_{config.FlushInterval}
    , TraceWallTime_{config.TraceWallTime}
    , TraceLbr_{config.TraceLbr}
    , TraceSignals_{config.TraceSignals}
    , EmitSampleTimestamps_{config.EmitSampleTimestamps}
    , ClockConverter_{readClock}
    , ObserveProcess_{std::move(observeProcess)}
    , SignalName_{signalName}
    , Now_{now}
{
    Y_ENSURE(FlushInterval_ > std::chrono::nanoseconds::zero(), "flush interval must be positive");
    Y_ENSURE(Now_ && SignalName_, "profile processor requires time and signal name readers");
}

void TProfileProcessor::FlushExpired(
    std::chrono::steady_clock::time_point now,
    TVector<TCompletedProfile>& completed
)
{
    // Flush deadlines must advance even after the last sample.
    const auto targets = State_.GetTargets();
    for (auto& [id, profiles] : TargetProfiles_) {
        const auto target = targets->ById.find(id);
        if (target == targets->ById.end() || !profiles.Target || target->second->Pending ||
            now - profiles.IntervalStart < FlushInterval_) {
            continue;
        }
        FlushTargetProfiles(profiles, completed);
        profiles.IntervalStart = now;
    }
}

void TProfileProcessor::Flush(TVector<TCompletedProfile>& completed) {
    std::exception_ptr error;
    const auto targets = State_.GetTargets();
    for (auto& [id, profiles] : TargetProfiles_) {
        const auto target = targets->ById.find(id);
        if (target == targets->ById.end() || target->second->Pending) {
            continue;
        }
        if (auto failure = FlushTargetProfiles(profiles, completed); failure && !error) {
            error = failure;
        }
    }
    if (error) {
        std::rethrow_exception(error);
    }
}

void TProfileProcessor::DiscardTarget(ui64 targetId) {
    TargetProfiles_.erase(targetId);
}

void TProfileProcessor::FinishTarget(ui64 targetId, TVector<TCompletedProfile>& completed) {
    const auto it = TargetProfiles_.find(targetId);
    if (it == TargetProfiles_.end()) {
        return;
    }
    const auto error = FlushTargetProfiles(it->second, completed);
    TargetProfiles_.erase(it);
    if (error) {
        std::rethrow_exception(error);
    }
}

TPerforatorNativePipelineStats TProfileProcessor::GetStats() const {
    auto result = Stats_;
    result.ClockUpdateErrors = ClockConverter_.UpdateErrors();
    return result;
}

std::exception_ptr TProfileProcessor::FlushTargetProfiles(
    TTargetProfiles& target,
    TVector<TCompletedProfile>& completed
) noexcept
{
    std::exception_ptr error;
    for (auto& accumulator : target.Profiles | std::views::values) {
        try {
            auto profile = accumulator.Finish();
            if (profile.SampleCount != 0) {
                completed.push_back(std::move(profile));
            }
        } catch (...) {
            ++Stats_.ProfileBuildFailures;
            if (!error) {
                error = std::current_exception();
            }
        }
    }
    target.Profiles.clear();
    target.Target.reset();
    return error;
}

void TProfileProcessor::ProcessSample(
    const TRawSample& sample,
    TStateSnapshot state,
    TVector<TCompletedProfile>& completed,
    ui64& processedTargets,
    bool draining,
    const TProfilingTargetState* targetsAfterRetirement,
    const TProfilingTargetState* currentTargets
)
{
    processedTargets = 0;
    const auto& header = sample.Header();
    TProfileSample profileSample{.State = std::move(state), .Raw = sample};
    const auto& metadata = profileSample.State;
    const auto& targets = *metadata.Global.Targets;
    const auto* continuousTarget = targets.Find(header.pid, header.tid, header.parent_cgroup);
    TStackVec<const TProfilingTarget*, 4> sampleTargets;
    const auto discard = [&](const TProfilingTarget& target) {
        return targetsAfterRetirement && target.Pending && !targetsAfterRetirement->Contains(target.Id);
    };
    if (continuousTarget && !discard(*continuousTarget) &&
        (header.sample_type != SAMPLE_TYPE_UPROBE || !targets.BaseUprobes.empty())) {
        sampleTargets.push_back(continuousTarget);
    }
    auto selectCustom = [&](const auto& candidates) {
        for (const auto* target : candidates) {
            if (!discard(*target) && MayMatchCustom(*target, header, profileSample.UnixNanos)) {
                sampleTargets.push_back(target);
            }
        }
    };
    selectCustom(targets.GlobalCustom);
    if (auto it = targets.CustomByProcess.find(header.pid); it != targets.CustomByProcess.end()) {
        selectCustom(it->second);
    }
    if (header.tid != header.pid) {
        if (auto it = targets.CustomByProcess.find(header.tid); it != targets.CustomByProcess.end()) {
            selectCustom(it->second);
        }
    }
    if (sampleTargets.empty()) {
        return;
    }
    profileSample.Process = metadata.FindProcess({header.pid, header.starttime});
    const auto& process = profileSample.Process;
    const auto stack = sample.UserStack();
    if (ObserveProcess_) {
        bool needsRescan = !process || process->StartTime == 0;
        for (size_t i = 0; i < stack.Count() && !needsRescan; ++i) {
            const auto address = stack.Read(i);
            needsRescan = address != 0 && !process->ResolveMapping(address);
        }
        ObserveProcess_(header.pid, header.starttime, needsRescan);
    }
    if (process) {
        PrepareTLSLabels(profileSample);
    }
    switch (header.sample_type) {
        case SAMPLE_TYPE_PERF_EVENT: {
            const ui64 eventId = header.sample_config.perf_event.id;
            const auto& perfEvents = metadata.Global.PerfEvents->Events;
            const auto globalEvent = perfEvents.find(eventId);
            const TPerfEventInfo* event = nullptr;
            if (globalEvent != perfEvents.end()) {
                event = &globalEvent->second;
            } else if (auto it = targets.CustomPerfEvents.find(eventId); it != targets.CustomPerfEvents.end()) {
                if (sampleTargets.front() == continuousTarget) {
                    sampleTargets.erase(sampleTargets.begin());
                }
                event = &it->second;
            } else {
                ++Stats_.UnresolvedPerfEvents;
                if (!TraceLbr_ || sample.Lbr().Empty()) {
                    return;
                }
            }
            if (sampleTargets.empty()) {
                return;
            }
            const auto& attr = header.sample_config.perf_event.attr;
            const bool branchOnly = attr.type == PERF_TYPE_RAW && attr.config == 0xc4;
            TStackVec<ui64, 2> values;
            if ((!branchOnly && event) || TraceLbr_) {
                values.push_back(ScalePerfCounterDelta(header.value));
                if (!branchOnly && event && TraceWallTime_) {
                    values.push_back(header.timedelta);
                }
            }
            std::optional<TProfileKey> eventKey;
            if (!branchOnly && event) {
                eventKey.emplace(event->Kind, event->Kind, event->Unit, EProfileOutput::Event, TraceWallTime_);
            }
            std::optional<TProfileKey> lbrKey;
            if (TraceLbr_) {
                lbrKey.emplace("lbr", "lbr", "stacks", EProfileOutput::LastBranchRecords);
            }
            for (const auto* target : sampleTargets) {
                if (eventKey) {
                    AccumulateIntoProfile(*target, *eventKey, profileSample, values);
                }
                if (lbrKey) {
                    AccumulateIntoProfile(*target, *lbrKey, profileSample, {values.data(), 1});
                }
            }
            break;
        }
        case SAMPLE_TYPE_KPROBE_FINISH_TASK_SWITCH: {
            TStackVec<ui64, 2> values{ScalePerfCounterDelta(header.value)};
            if (TraceWallTime_) {
                values.push_back(header.timedelta);
            }
            const TProfileKey key{"cpu", "cpu", "cycles", EProfileOutput::Event, TraceWallTime_};
            for (const auto* target : sampleTargets) {
                AccumulateIntoProfile(*target, key, profileSample, values);
            }
            break;
        }
        case SAMPLE_TYPE_TRACEPOINT_SIGNAL_DELIVER:
            if (TraceSignals_) {
                profileSample.SignalName = SignalName_(header.sample_config.sig);
                const ui64 value = 1;
                const TProfileKey key{"signal", "signal", "count"};
                for (const auto* target : sampleTargets) {
                    AccumulateIntoProfile(*target, key, profileSample, {&value, 1});
                }
            }
            break;
        case SAMPLE_TYPE_UPROBE: {
            const ui64 address = stack.Empty() ? 0 : stack.Read(0);
            const auto* mapping = address && process ? process->ResolveMapping(address) : nullptr;
            if (!mapping || mapping->BuildId.empty()) {
                sampleTargets.clear();
                break;
            }
            const ui64 offset = address - mapping->Begin + mapping->FileOffset;
            size_t consumerCount = 0;
            const ui64 value = 1;
            for (const auto* target : sampleTargets) {
                const auto& uprobes = target == continuousTarget ? targets.BaseUprobes : target->Uprobes;
                if (const auto* outputs = FindUprobes(uprobes, mapping->BuildId, offset)) {
                    for (const auto& output : *outputs) {
                        AccumulateIntoProfile(
                            *target,
                            {
                                output.ProfileName,
                                output.SampleKind.empty() ? TString{"uprobe"} : output.SampleKind,
                                "count"
                            },
                            profileSample,
                            {&value, 1}
                        );
                    }
                    sampleTargets[consumerCount++] = target;
                }
            }
            sampleTargets.resize(consumerCount);
            break;
        }
        case SAMPLE_TYPE_TRACEPOINT_SCHED_SWITCH:
        case SAMPLE_TYPE_UNDEFINED:
            break;
    }
    for (const auto* target : sampleTargets) {
        if (!draining && (!currentTargets || currentTargets->Contains(target->Id))) {
            MaybeFlushTarget(*target, completed);
        }
        ++processedTargets;
        ++Stats_.SampleProcessingCount;
    }
}

bool TProfileProcessor::MayMatchCustom(
    const TProfilingTarget& target,
    const record_sample_header& header,
    std::optional<i64>& sampleUnixNanos
)
{
    const bool matchesEvent =
        (header.sample_type == SAMPLE_TYPE_PERF_EVENT &&
         (target.CollectAllPerfEvents || target.PerfEvents.contains(header.sample_config.perf_event.id))) ||
        (header.sample_type == SAMPLE_TYPE_UPROBE && !target.Uprobes.empty());
    if (!matchesEvent) {
        return false;
    }
    if (target.StartTimestampNanos == 0 && target.EndTimestampNanos == 0) {
        return true;
    }
    if (!sampleUnixNanos) {
        sampleUnixNanos = ClockConverter_.MonotonicToUnixNanos(header.collection_time);
    }
    return (target.StartTimestampNanos == 0 || *sampleUnixNanos >= target.StartTimestampNanos) &&
           (target.EndTimestampNanos == 0 || *sampleUnixNanos <= target.EndTimestampNanos);
}

void TProfileProcessor::PrepareTLSLabels(TProfileSample& sample) {
    const auto tls = sample.Raw.Tls();
    const auto& keys = sample.Process->TLSLabelKeys;
    auto& stats = Stats_.SampleLabels;
    for (size_t i = 0; i < tls.Count(); ++i) {
        const auto variable = tls.Read(i);
        char number[std::numeric_limits<ui64>::digits10 + 1];
        const auto value = FormatTLSValue(variable, number);
        if (!value) {
            continue;
        }
        ++stats.TLSValuesFormatted;
        stats.TLSFormattedBytes += value->size();
        if (const auto key = keys.find(variable.offset); key != keys.end()) {
            sample.TLSLabels.push_back({key->second, TString{*value}});
        } else {
            ++stats.TLSResolveErrors;
        }
    }
}

void TProfileProcessor::MaybeFlushTarget(
    const TProfilingTarget& target,
    TVector<TCompletedProfile>& completed
)
{
    const auto now = Now_();
    auto [targetIt, inserted] = TargetProfiles_.try_emplace(target.Id);
    auto& profiles = targetIt->second;
    if (inserted) {
        profiles.IntervalStart = InitialProfileIntervalStart(target, now);
    }
    if (target.Pending || now - profiles.IntervalStart < FlushInterval_) {
        return;
    }
    FlushTargetProfiles(profiles, completed);
    profiles.IntervalStart = now;
}

void TProfileProcessor::AccumulateIntoProfile(
    const TProfilingTarget& target,
    const TProfileKey& key,
    TProfileSample& sample,
    TConstArrayRef<ui64> values
)
{
    auto [targetIt, inserted] = TargetProfiles_.try_emplace(target.Id);
    if (inserted) {
        targetIt->second.IntervalStart = InitialProfileIntervalStart(target, Now_());
    }
    if (!targetIt->second.Target) {
        targetIt->second.Target = sample.State.Global.Targets->Get(target.Id);
    }
    auto& profiles = targetIt->second.Profiles;
    auto profileIt = profiles.find(key);
    if (profileIt == profiles.end()) {
        TStackVec<TSampleValueType, 2> valueTypes{{key.SampleKind, key.SampleUnit}};
        if (key.IncludeWallTime) {
            valueTypes.push_back({"wall", "seconds"});
        }
        profileIt = profiles.try_emplace(
            key,
            key.OutputKind,
            valueTypes,
            targetIt->second.Target->ProfileOptions,
            EmitSampleTimestamps_
        ).first;
    }
    try {
        if (!sample.UnixNanos) {
            sample.UnixNanos = ClockConverter_.MonotonicToUnixNanos(sample.Raw.Header().collection_time);
        }
        if (key.OutputKind == EProfileOutput::Event && !sample.RuntimeFrames) {
            sample.RuntimeFrames.emplace(ResolveRuntimeFrames(sample.Raw, RuntimeResolver_));
        }
        profileIt->second.Accumulate(
            sample.State.Global,
            sample.Process.get(),
            sample.Raw,
            *sample.UnixNanos,
            sample.RuntimeFrames ? &*sample.RuntimeFrames : nullptr,
            values,
            sample.TLSLabels,
            sample.SignalName
        );
    } catch (const std::bad_alloc&) {
        profiles.erase(profileIt);
        ++Stats_.ProfileBuildFailures;
        throw;
    }
}

std::chrono::steady_clock::time_point TProfileProcessor::InitialProfileIntervalStart(
    const TProfilingTarget& target,
    std::chrono::steady_clock::time_point now
)
{
    if (target.CreatedTimestampNanos == 0) {
        return now;
    }
    const i64 wallNow = ClockConverter_.MonotonicToUnixNanos(
        std::chrono::duration_cast<std::chrono::nanoseconds>(now.time_since_epoch()).count()
    );
    if (wallNow <= target.CreatedTimestampNanos) {
        return now;
    }
    return now - std::chrono::nanoseconds(wallNow - target.CreatedTimestampNanos);
}

} // namespace NPerforator::NAgent::NNativePipeline
