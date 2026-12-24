#pragma once

#include "clock.h"
#include "pipeline_stats.h"
#include "profile_accumulator.h"
#include "raw_sample.h"
#include "runtime.hpp"
#include "state.hpp"

#include <util/generic/hash.h>
#include <util/generic/hash_set.h>
#include <util/generic/vector.h>

#include <chrono>
#include <exception>
#include <functional>
#include <map>
#include <memory>
#include <optional>

namespace NPerforator::NAgent::NNativePipeline {

struct TProfileProcessorConfig {
    std::chrono::nanoseconds FlushInterval;
    bool TraceWallTime = false;
    bool TraceLbr = false;
    bool TraceSignals = false;
    bool EmitSampleTimestamps = false;
};

// Dependencies are borrowed for the processor lifetime. Calls require serialization.
// Completed profiles own their proto, output labels and accepted sample counts.
// Operations may append completed profiles before throwing; the caller still owns them.
class TProfileProcessor {
public:
    using TNowFunction = std::chrono::steady_clock::time_point (*)();
    using TProcessObserver = std::function<void(ui32, ui64, bool)>;
    using TSignalNameResolver = TString (*)(i32);

    TProfileProcessor(
        IRuntimeResolver& runtimeResolver,
        TPerforatorNativePipelineStats& stats,
        const TProfileProcessorConfig& config,
        TProcessObserver observeProcess,
        TSignalNameResolver signalName,
        TNowFunction now = std::chrono::steady_clock::now,
        TMonotonicClockConverter::TClockReader readClock = clock_gettime
    );
    TProfileProcessor(const TProfileProcessor&) = delete;
    TProfileProcessor& operator=(const TProfileProcessor&) = delete;

    void ProcessSample(
        const TRawSample& sample,
        TStateSnapshot state,
        const TProfilingTargetState& targets,
        TVector<TCompletedProfile>& profiles,
        ui64& processedTargets,
        bool draining = false,
        const THashSet<const TProfilingTarget*>* removedTargets = nullptr,
        const TProfilingTargetState* currentTargets = nullptr
    );
    void FlushExpired(
        const TProfilingTargetState& targets,
        std::chrono::steady_clock::time_point now,
        TVector<TCompletedProfile>& profiles
    );
    void Flush(const TProfilingTargetState& targets, TVector<TCompletedProfile>& profiles);
    void DiscardTarget(ui64 targetId);
    void FinishTarget(ui64 targetId, TVector<TCompletedProfile>& profiles);
    TPerforatorNativePipelineStats GetStats() const;

private:
    struct TProfileKey {
        TString ProfileName;
        TString SampleKind;
        TString SampleUnit;
        EProfileOutput OutputKind = EProfileOutput::Event;
        bool IncludeWallTime = false;

        bool operator<(const TProfileKey& other) const;
    };

    struct TTargetProfiles {
        std::chrono::steady_clock::time_point IntervalStart{};
        std::shared_ptr<const TProfilingTarget> Target;
        std::map<TProfileKey, TSampleAccumulator> Profiles;
        std::exception_ptr BuildError;
    };

    struct TProfileSample {
        TStateSnapshot State;
        const TProfilingTargetState& Targets;
        const TRawSample& Raw;
        std::shared_ptr<const TProcessState> Process;
        std::optional<i64> UnixNanos;
        std::optional<TRuntimeFrameBatch> RuntimeFrames;
        TSampleMetadata Metadata;
    };

    std::exception_ptr FlushTargetProfiles(
        TTargetProfiles& target,
        TVector<TCompletedProfile>& profiles
    ) noexcept;
    bool MayMatchCustom(
        const TProfilingTarget& target,
        const record_sample_header& header,
        std::optional<i64>& sampleUnixNanos
    );
    static void PrepareBranchFrames(TProfileSample& sample);
    void ResolveCgroups(TProfileSample& sample);
    void PrepareTLSLabels(TProfileSample& sample);
    void MaybeFlushTarget(const TProfilingTarget& target, TVector<TCompletedProfile>& profiles);
    void AccumulateIntoProfile(
        const TProfilingTarget& target,
        const TProfileKey& key,
        TProfileSample& sample,
        TConstArrayRef<ui64> values
    );
    std::chrono::steady_clock::time_point InitialProfileIntervalStart(
        const TProfilingTarget& target,
        std::chrono::steady_clock::time_point now
    );

    IRuntimeResolver& RuntimeResolver_;
    TPerforatorNativePipelineStats& Stats_;
    const std::chrono::nanoseconds FlushInterval_;
    const bool TraceWallTime_;
    const bool TraceLbr_;
    const bool TraceSignals_;
    const bool EmitSampleTimestamps_;
    TMonotonicClockConverter ClockConverter_;
    TProcessObserver ObserveProcess_;
    const TSignalNameResolver SignalName_;
    const TNowFunction Now_;
    THashMap<ui64, TTargetProfiles> TargetProfiles_;
};

} // namespace NPerforator::NAgent::NNativePipeline
