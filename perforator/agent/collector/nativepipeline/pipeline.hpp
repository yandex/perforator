#pragma once

#include "pipeline.h"

#include "processor.h"
#include "runtime.hpp"

#include <perforator/agent/collector/perfbuffer/perf_buffer.h>

#include <util/generic/hash_set.h>

#include <array>
#include <chrono>
#include <exception>
#include <memory>

namespace NPerforator::NAgent::NNativePipeline {

// Perf-buffer adapter returning owning processor output, including on errors.
// The caller serializes all operations and keeps state, fd and Go handles live.
// Callbacks must not reenter this pipeline. Dispose does not drain.
class TPipeline {
public:
    using TNowFunction = TProfileProcessor::TNowFunction;

    TPipeline(
        TStateStore& state,
        const TPerforatorNativePipelineConfig& config,
        TNowFunction now = std::chrono::steady_clock::now,
        TMonotonicClockConverter::TClockReader readClock = clock_gettime
    );
    TPipeline(const TPipeline&) = delete;
    TPipeline& operator=(const TPipeline&) = delete;
    TPipeline(TPipeline&&) = delete;
    TPipeline& operator=(TPipeline&&) = delete;

    void Poll(int timeoutMs, TVector<TCompletedProfile>& profiles);
    void Drain(TVector<TCompletedProfile>& profiles);
    void ReplaceTargets(const TPerforatorTargetSnapshot& snapshot, bool tentative = false);
    void FinishTargetUpdate(bool commit) noexcept;
    TPerforatorNativePipelineStats GetStats() const;

private:
    struct TTargetRetirement {
        ui64 StoppedAtNanos;
        std::shared_ptr<const TProfilingTargetState> Targets;
        std::shared_ptr<const TPerfEventState> PerfEvents;
        THashSet<const TProfilingTarget*> RemovedTargets;
    };

    static bool OnPerfEvent(void* context, int, const perf_event_header* event) noexcept;
    std::exception_ptr FinishRetirements(TVector<TCompletedProfile>& profiles);
    void ConsumePending();
    void FlushAll(TVector<TCompletedProfile>& profiles);
    ui64 MonotonicNowNanos() const;
    void RecordSampleProcessingLatency(const record_sample_header& header, ui64 targetCount);
    void CheckReadResult(int status, const char* operation);

    TStateStore& State_;
    const std::array<ui16, PERFORATOR_LANGUAGE_COUNT> LanguageFrameSizes_;
    std::shared_ptr<const TProfilingTargetState> Targets_ = std::make_shared<TProfilingTargetState>();
    TPerforatorNativePipelineStats Stats_{};
    TGoRuntimeResolver RuntimeResolver_;
    const TNowFunction Now_;
    TProfileProcessor Processor_;
    std::unique_ptr<NPerfBuffer::TPerfBuffer> Buffer_;
    std::chrono::steady_clock::time_point LastBufferSweep_{};
    // Borrows the output of the current Poll or Drain.
    TVector<TCompletedProfile>* CompletedProfiles_ = nullptr;
    bool Draining_ = false;
    TVector<TTargetRetirement> Retirements_;
    std::exception_ptr CallbackError_;
};

} // namespace NPerforator::NAgent::NNativePipeline
