#pragma once

#include "raw_sample.h"
#include "runtime.hpp"
#include "state.hpp"

#include <perforator/lib/profile/builder.h>
#include <perforator/proto/profile/profile.pb.h>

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
    // signalName is supplied for signal samples, including an empty unknown name.
    // Values follow the schema supplied at construction.
    // Allocation failure requires discarding this accumulator.
    void Accumulate(
        const TGlobalProfilingState& state,
        const TProcessState* process,
        const TRawSample& sample,
        i64 timestampNanos,
        const TRuntimeFrameBatch* runtimeFrames,
        TConstArrayRef<ui64> values,
        TConstArrayRef<TStringLabel> tlsLabels,
        TStringBuf signalName = {}
    );

    TCompletedProfile Finish();

private:
    void FeedTimestamp(i64 timestampNanos);
    void AddCommonLabels(
        NProfile::TProfileBuilder::TSimpleSampleKeyBuilder& sampleKeyBuilder,
        const TGlobalProfilingState& state,
        const TProcessState* process,
        const TRawSample& sample,
        TConstArrayRef<TStringLabel> tlsLabels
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
