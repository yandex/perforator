#pragma once

#include "pipeline_stats.h"
#include "state.h"

#include <perforator/agent/collector/progs/unwinder/contract/language_ids.h>
#include <perforator/lib/profile/c/error.h>

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

typedef void* TPerforatorNativePipeline;

typedef struct {
    uint32_t Pid;
    uint64_t SampleCount;
} TPerforatorPIDSampleCount;

typedef struct {
    int SamplesMapFd;
    size_t PerfBufferPerCpuSize;
    uint32_t PerfBufferWatermark;
    uint64_t FlushIntervalNanos;
    uint64_t ProcessObserverHandle;
    uint64_t RuntimeResolverHandle;
    uint8_t TraceWallTime;
    uint8_t TraceLbr;
    uint8_t TraceSignals;
    uint8_t EmitSampleTimestamps;
    uint16_t LanguageFrameSizes[PERFORATOR_LANGUAGE_COUNT];
} TPerforatorNativePipelineConfig;

typedef struct {
    uint64_t TargetId;
    // On export failure only TargetId is set and Body.Data is NULL.
    TPerforatorStringView Body;
    const TPerforatorStringLabel* TargetLabels;
    size_t TargetLabelCount;
    const TPerforatorStringView* BuildIds;
    size_t BuildIdCount;
    const TPerforatorStringView* Envs;
    size_t EnvCount;
    const TPerforatorStringView* EventTypes;
    size_t EventTypeCount;
    const TPerforatorStringView* SignalTypes;
    size_t SignalTypeCount;
    uint64_t SampleCount;
    const TPerforatorPIDSampleCount* PIDSampleCounts;
    size_t PIDCount;
    int64_t StartTimestampNanos;
    int64_t EndTimestampNanos;
} TPerforatorNativeProfile;

// A returned descriptor owns its serialized profiles independently of the pipeline.
typedef struct {
    const TPerforatorNativeProfile* Profiles;
    size_t Count;
    // Serialization failures for this operation, separate from collection stats.
    uint64_t ProfileExportFailures;
} TPerforatorNativeProfiles;

void PerforatorNativeProfilesDispose(TPerforatorNativeProfiles* profiles);

// Returns a malloc-owned error message on failure, or NULL on success.
char* PerforatorGoObserveNativeProcessSample(
    uint64_t processObserverHandle,
    uint32_t pid,
    uint64_t startTime,
    uint8_t needsRescan
);
// State, callback handles and map fd must outlive the pipeline. The caller
// provides one pipeline per state and one reader per perf map. All operations
// require external serialization. Dispose releases resources without flushing.
TPerforatorError PerforatorNativePipelineCreate(
    TPerforatorNativeState state,
    const TPerforatorNativePipelineConfig* config,
    TPerforatorNativePipeline* result
);

void PerforatorNativePipelineDispose(TPerforatorNativePipeline pipeline);

// Serialize snapshot preparation and publication. Publish the initial snapshot
// before the first Poll. Disable private event sources before removing their target.
// Poll or Drain finishes the target using samples collected through the time of removal.
TPerforatorError PerforatorNativePipelineReplaceTargets(
    TPerforatorNativePipeline pipeline,
    const TPerforatorTargetSnapshot* snapshot,
    uint8_t tentative
);

// Finish a successful tentative update before any other pipeline call.
void PerforatorNativePipelineFinishTargetUpdate(TPerforatorNativePipeline pipeline, uint8_t commit);

// Dispose output even on error. A read failure still finalizes removed targets
// from samples read so far.
TPerforatorError PerforatorNativePipelinePoll(
    TPerforatorNativePipeline pipeline,
    TPerforatorNativeProfiles** profiles
);

// Sources must be disabled before drain. It consumes each ring through its
// observed head and finalizes active targets.
TPerforatorError PerforatorNativePipelineDrain(
    TPerforatorNativePipeline pipeline,
    TPerforatorNativeProfiles** profiles
);

TPerforatorError PerforatorNativePipelineGetStats(
    TPerforatorNativePipeline pipeline,
    TPerforatorNativePipelineStats* result
);

#ifdef __cplusplus
}
#endif
