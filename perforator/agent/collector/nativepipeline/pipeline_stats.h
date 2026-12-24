#pragma once

#include "sample_stats.h"

#include <stdint.h>

typedef struct {
    // Successfully parsed raw records, counted before dispatch.
    uint64_t SampleRecordsParsed;
    uint64_t SamplesMalformed;
    uint64_t SamplesLost;
    uint64_t BpfRuntimeNanos;
    // One completion per selected target, after processing the record.
    uint64_t SampleProcessingCount;
    uint64_t SampleProcessingLatencyMillisSum;
    uint64_t ProfileBuildFailures;
    uint64_t UnresolvedPerfEvents;
    uint64_t ClockUpdateErrors;
    // Nonzero user IPs and the innermost cgroup, once per record before fan-out.
    uint64_t MappingHits;
    uint64_t MappingMisses;
    uint64_t CgroupHits;
    uint64_t CgroupMisses;
    TPerforatorSampleLabelStats SampleLabels;
} TPerforatorNativePipelineStats;
