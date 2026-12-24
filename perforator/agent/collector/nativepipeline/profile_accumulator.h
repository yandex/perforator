#pragma once

#include "raw_sample.h"
#include "runtime.hpp"
#include "state.hpp"

#include <perforator/lib/profile/builder.h>
#include <perforator/proto/profile/profile.pb.h>

#include <library/cpp/containers/stack_vector/stack_vec.h>

#include <util/generic/array_ref.h>
#include <util/generic/hash.h>
#include <util/generic/strbuf.h>
#include <util/generic/string.h>
#include <util/generic/vector.h>

namespace NPerforator::NAgent::NNativePipeline {

// Selection is made by routing; wall adds a value to the event profile.
enum class EProfileOutput {
    Event,
    LastBranchRecords,
};

struct TSampleValueType {
    TString Kind;
    TString Unit;
};

struct TBranchFrame {
    ui64 Address;
    const TMapping* Mapping;
};

// Mappings, names and workload borrow the snapshots for one raw sample.
struct TSampleMetadata {
    // One slot per raw user frame, including zero addresses and missing mappings.
    TStackVec<const TMapping*, 128> UserMappings;
    TStackVec<TBranchFrame, 2 * 32> BranchFrames;
    TStringBuf ParentCgroup;
    // Innermost first, in the same order as the raw cgroup IDs.
    TStackVec<TStringBuf, PARENT_CGROUP_MAX_LEVELS> CgroupNames;
    const TWorkload* Workload = nullptr;
    TStackVec<TStringLabel, 4> TLSLabels;
    TString SignalName;
};

struct TCompletedProfile {
    ui64 TargetId = 0;
    NProto::NProfile::Profile Profile;
    TVector<TStringLabel> TargetLabels;
    // Accepted samples before builder aggregation.
    ui64 SampleCount = 0;
    THashMap<ui32, ui64> PIDSampleCounts;
};

// Owns the builder and profile for one interval. Finish transfers the result;
// the next interval requires a new accumulator.
// All operations require serialization.
class TSampleAccumulator {
public:
    TSampleAccumulator(
        EProfileOutput output,
        TConstArrayRef<TSampleValueType> valueTypes,
        TProfileOptions options = {},
        bool emitPerSampleTimestamps = false
    );
    TSampleAccumulator(const TSampleAccumulator&) = delete;
    TSampleAccumulator& operator=(const TSampleAccumulator&) = delete;

    // Inputs are borrowed for the call; runtimeFrames is required for Event output.
    // Values follow the schema supplied at construction.
    // Allocation failure requires discarding this accumulator.
    void Accumulate(
        const TKernelSymbolState* kernelSymbols,
        const TProcessState* process,
        const TRawSample& sample,
        i64 timestampNanos,
        const TRuntimeFrameBatch* runtimeFrames,
        TConstArrayRef<ui64> values,
        const TSampleMetadata& metadata
    );

    TCompletedProfile Finish();

private:
    void FeedTimestamp(i64 timestampNanos);
    void AddCommonLabels(
        NProfile::TProfileBuilder::TSimpleSampleKeyBuilder& sampleKeyBuilder,
        const TProcessState* process,
        const TRawSample& sample,
        const TSampleMetadata& metadata
    );

    TVector<NProfile::TValueTypeId> ValueTypeIds_;
    const EProfileOutput Output_;
    TProfileOptions Options_;
    bool EmitPerSampleTimestamps_ = false;
    TCompletedProfile Result_;
    NProfile::TProfileBuilder Builder_{&Result_.Profile};
    bool HasTimestampRange_ = false;
    i64 MinTimestampNanos_ = 0;
    i64 MaxTimestampNanos_ = 0;
    bool Finished_ = false;
};

} // namespace NPerforator::NAgent::NNativePipeline
