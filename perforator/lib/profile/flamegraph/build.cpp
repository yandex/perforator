#include "build.h"

#include <perforator/lib/profile/profile.h>
#include <perforator/lib/profile/trie/trie.h>
#include <perforator/lib/profile/well_known.h>

#include <library/cpp/containers/absl/flat_hash_map.h>

#include <contrib/libs/rapidjson/include/rapidjson/writer.h>
#include <contrib/libs/rapidjson/include/rapidjson/stringbuffer.h>

#include <util/generic/algorithm.h>
#include <util/generic/hash.h>
#include <util/generic/yexception.h>
#include <util/memory/pool.h>
#include <util/string/cast.h>

#include <limits>
#include <type_traits>

namespace NPerforator::NProfile {

////////////////////////////////////////////////////////////////////////////////

// Resolve sample type index from default_sample_type metadata.
// Uses pprof behavior: match DefaultSampleType by Type string, or fall back to last sample type.
TValueTypeId GuessDefaultSampleType(TProfile profile) {
    Y_ENSURE(profile.ValueTypes().size() > 0, "profile has no sample types");

    const auto& metadata = profile.GetMetadata();

    // If default_sample_type is set, find matching value type by string comparison (like pprof does)
    if (metadata.default_sample_type() > 0) {
        TStringBuf defaultType = profile.String(TStringId::FromInternalIndex(metadata.default_sample_type())).View();
        for (TValueType valueType : profile.ValueTypes()) {
            if (valueType.GetType().View() == defaultType) {
                return valueType.GetIndex();
            }
        }
    }

    // Fall back to last sample type (pprof default behavior)
    return profile.ValueTypes().back().GetIndex();
}

////////////////////////////////////////////////////////////////////////////////

namespace {

////////////////////////////////////////////////////////////////////////////////

// Outcome of descending one root-side stack segment, stored in the segment memo.
// A trie node sits at a unique depth, so (startNode, segmentId) pins the entry depth — the
// same pair yields identical frames and identical cap behavior every time, making the
// outcome deterministic and replayable: Length advances depth on replay, Truncated stops
// the stack (emitting the "(truncated stack)" marker). Bitfields keep it ui64-sized so it
// fits the memo value slot without packing.
struct TSegmentOutcome {
    TFlameTrie::TIndex EndNode = TFlameTrie::RootId();
    ui32 Length : 31 = 0;
    ui32 Truncated : 1 = 0;
};
// Stored by value in the memo: must be a trivially-copyable POD that fits the ui64 slot.
static_assert(sizeof(TSegmentOutcome) == sizeof(ui64));
static_assert(std::is_standard_layout_v<TSegmentOutcome>);
static_assert(std::is_trivially_copyable_v<TSegmentOutcome>);

// Segment-memo key: the (startNode id, segment id) pair the outcome is cached against.
ui64 SegmentMemoKey(TFlameTrie::TIndex startNodeId, ui32 segmentId) {
    static_assert(std::numeric_limits<TFlameTrie::TIndex>::digits <= 32);
    return (static_cast<ui64>(startNodeId) << 32) | segmentId;
}

TStringBuf DisplayPath(TStringBuf path) {
    path.SkipPrefix("/-B") || path.SkipPrefix("/-S");
    if (path == "??" || path == "<invalid>" || path == "<unknown>" || path == "<undefined>") {
        return {};
    }
    return path;
}

} // anonymous namespace

TStringBuf GetFlameOrigin(TStringBuf binaryPath) {
    if (binaryPath.size() > 2 && binaryPath.StartsWith('[') && binaryPath.EndsWith(']')) {
        auto name = binaryPath.SubStr(1, binaryPath.size() - 2);
        if (auto* origin = FindPtr(FlameOriginNames, name)) {
            return *origin;
        }
    }
    return "native";
}

TStringBuf TFlameFrameKey::GetOrigin(TProfile profile) const {
    return Kind == EKind::TruncatedStack ? TStringBuf{} : GetFlameOrigin(profile.String(OriginId).View());
}

TStringBuf TFlameFrameKey::GetName(TProfile profile) const {
    switch (Kind) {
        case EKind::Function:
            return profile.String(NameId).View();
        case EKind::UnsymbolizedFunction:
            return "<unsymbolized function>";
        case EKind::UnsymbolizedAddress:
            return "??";
        case EKind::UnknownMapping:
            return "<unknown mapping>";
        case EKind::TruncatedStack:
            return "(truncated stack)";
    }
    Y_UNREACHABLE();
}

void TFlameFrameKey::FormatFile(TProfile profile, const NProto::NProfile::RenderOptions& options, TString& result) const {
    result.clear();
    if (!options.show_file_names() || !FileId.IsValid()) {
        return;
    }
    auto path = DisplayPath(profile.String(FileId).View());
    if (path.empty()) {
        return;
    }
    result += options.file_path_prefix();
    result += path;
    if (Line) {
        result += ':';
        result += ToString(Line);
    }
}

TFlameTrieResult BuildFlameTrie(
    TProfile profile,
    const NProto::NProfile::RenderOptions& options,
    TValueTypeId sampleTypeIndex,
    TVector<TFlameTrie::TIndex>* nodeIdRemapping
) {
    auto keyIds = TWellKnownLabelKeyIds::Build(profile);

    TFlameTrieBuilder builder;
    TVector<TFlameNodeId> denseToNode;

    // Intern each distinct node identity to a dense ui32 (id 0 == root). The trie
    // is then keyed by ui32 instead of the variant, shrinking the edge-map key from ~28 to
    // 8 bytes (far more cache-resident). denseToNode maps id -> identity for rendering.
    absl::flat_hash_map<TFlameNodeId, ui32> nodeIntern;
    auto intern = [&](const TFlameNodeId& id) -> ui32 {
        auto [it, inserted] = nodeIntern.try_emplace(id, static_cast<ui32>(denseToNode.size()));
        if (inserted) {
            denseToNode.push_back(id);
        }
        return it->second;
    };
    intern(TFlameNodeId{});  // root identity -> dense 0

    TVector<TFlameValue> keyValues(profile.SampleKeys().size());
    for (auto sample : profile.Samples()) {
        ui32 keyIndex = sample.GetKey().GetIndex().GetInternalIndex();
        keyValues[keyIndex].SampleCount += 1;
        keyValues[keyIndex].EventCount += sample.GetValues()[*sampleTypeIndex].GetValue();
    }

    using EKind = TFlameFrameKey::EKind;
    absl::flat_hash_map<TStringBuf, TStringId> fileIds;
    auto fileId = [&](TProfileString file) {
        auto path = DisplayPath(file.View());
        if (path.empty()) {
            return TStringId::Invalid();
        }
        return fileIds.try_emplace(path, file.GetIndex()).first->second;
    };
    TVector<TFlameFrameKey> functions;
    functions.reserve(profile.Functions().size());
    for (auto function : profile.Functions()) {
        auto name = function.GetName();
        if (name.View().empty()) {
            name = function.GetSystemName();
        }
        auto text = name.View();
        TFlameFrameKey key;
        if (text.empty() || text == "??" || text == "<invalid>" || text == "<undefined>") {
            key.Kind = EKind::UnsymbolizedFunction;
        } else {
            key.NameId = name.GetIndex();
        }
        if (options.show_file_names()) {
            key.FileId = fileId(function.GetFileName());
        }
        functions.push_back(key);
    }

    TVector<TStringId> origins;
    origins.reserve(profile.Binaries().size());
    for (auto binary : profile.Binaries()) {
        auto path = binary.GetPath();
        origins.push_back(GetFlameOrigin(path.View()) == "native" ? TStringId::Zero() : path.GetIndex());
    }

    const ui32 frameCount = profile.StackFrames().size();
    TVector<ui32> frameOff(frameCount + 1, 0);
    TVector<ui32> frameFlat;
    frameFlat.reserve(frameCount);
    for (TStackFrame frame : profile.StackFrames()) {
        frameOff[*frame.GetIndex()] = frameFlat.size();
        auto binary = frame.GetBinary();
        const bool missing = binary.GetIndex() == TBinaryId::Zero();
        auto path = binary.GetPath();
        auto origin = origins[*binary.GetIndex()];
        auto lines = frame.GetInlineChain().GetLines();
        if (lines.empty()) {
            TFlameFrameKey key{
                .Kind = missing ? EKind::UnknownMapping : EKind::UnsymbolizedAddress,
                .FileId = missing ? TStringId::Invalid() : path.GetIndex(),
                .OriginId = origin,
            };
            frameFlat.push_back(intern(key));
            continue;
        }
        for (auto line : lines | std::views::reverse) {
            auto key = functions[*line.GetFunction().GetIndex()];
            key.OriginId = origin;
            if (missing && key.Kind == EKind::UnsymbolizedFunction) {
                key.Kind = EKind::UnknownMapping;
            }
            if (!key.FileId.IsValid() && options.show_file_names()) {
                key.FileId = fileId(path);
            }
            if (key.FileId.IsValid() && options.show_line_numbers()) {
                key.Line = line.GetLine();
            }
            frameFlat.push_back(intern(key));
        }
    }
    frameOff[frameCount] = frameFlat.size();

    // Effective depth cap; max_depth == 0 means unlimited.
    const ui32 depthCap = options.max_depth() == 0
        ? std::numeric_limits<ui32>::max()
        : options.max_depth();
    const ui32 truncatedDense = intern(TFlameFrameKey{.Kind = EKind::TruncatedStack});

    // Memoize shared root-side segments: SegmentMemoKey -> TSegmentOutcome. Many samples
    // share a root-side path, so this replays the segment instead of re-descending it. With
    // no cap nothing truncates, so every entry is a full segment.
    absl::flat_hash_map<ui64, TSegmentOutcome> segMemo;

    for (auto sampleKey : profile.SampleKeys()) {
        ui32 keyIndex = sampleKey.GetIndex().GetInternalIndex();
        TFlameValue value = keyValues[keyIndex];
        if (value.SampleCount == 0) {
            continue;
        }

        auto node = builder.RootId();
        ui32 depth = 0;  // labels + frames descended; drives depth-limit truncation

        // descend builds structure only; the value is added once at the leaf below
        // and propagated up by ReduceToRoot after the whole build.
        auto descend = [&](ui32 denseId) {
            node = builder.GetOrCreateChild(node, denseId);
            ++depth;
        };

        // Label order: containers, pid, process name, thread name, signal. ThreadId is
        // intentionally excluded (only ThreadCommand is rendered).
        // Match pkg/profile/labels.ExtractProcessInfo: a nanny prefix anywhere in
        // the workload hierarchy hides its first container (the pod wrapper).
        bool skipFirstContainer = false;
        for (auto label : sampleKey.GetWellKnownLabel(NProto::NProfile::Workload)) {
            if (label.IsString() && label.GetString().View().StartsWith("iss_hook_")) {
                skipFirstContainer = true;
                break;
            }
        }
        std::array<TLabelId, 4> labelNodes{{
            TLabelId::Invalid(),  // ProcessId (pid)
            TLabelId::Invalid(),  // ProcessCommand (process name)
            TLabelId::Invalid(),  // ThreadCommand (thread name)
            TLabelId::Invalid(),  // SignalName
        }};
        for (auto label : sampleKey.GetLabels()) {
            auto labelType = keyIds.GetLabel(label.GetKey().GetIndex());
            if (!labelType) {
                continue;
            }
            switch (*labelType) {
                case NProto::NProfile::Workload:
                    if (label.IsString()) {
                        if (skipFirstContainer) {
                            skipFirstContainer = false;
                            break;
                        }
                        descend(intern(TFlameNodeId{label.GetIndex()}));
                    }
                    break;
                case NProto::NProfile::ProcessId:
                    if (label.IsNumber()) {
                        labelNodes[0] = label.GetIndex();
                    }
                    break;
                case NProto::NProfile::ProcessCommand:
                    if (label.IsString() && label.GetString().GetIndex() != TStringId::Zero()) {
                        labelNodes[1] = label.GetIndex();
                    }
                    break;
                case NProto::NProfile::ThreadId:
                    break;  // intentionally skipped
                case NProto::NProfile::ThreadCommand:
                    if (label.IsString() && label.GetString().GetIndex() != TStringId::Zero()) {
                        labelNodes[2] = label.GetIndex();
                    }
                    break;
                case NProto::NProfile::SignalName:
                    if (label.IsString() && label.GetString().GetIndex() != TStringId::Zero()) {
                        labelNodes[3] = label.GetIndex();
                    }
                    break;
                default:
                    break;
            }
        }
        for (TLabelId labelId : labelNodes) {
            if (labelId.IsValid()) {
                descend(intern(TFlameNodeId{labelId}));
            }
        }

        // Per stack: replay the shared root-side segment from the memo, or descend it once
        // and record the outcome. The outcome is deterministic per (startNode, segmentId)
        // — see segMemo above — so a truncation is cached exactly like a full descent. Frame
        // order is reverse(GetFrames) = reverse(segment) + TopFrame. On truncation we stop
        // and emit one "(truncated stack)" node. With no cap the truncated bit is never set,
        // so this is the plain segment-memo fast path.
        bool truncated = false;
        for (TStack stack : sampleKey.GetStacks() | std::views::reverse) {
            if (truncated) {
                break;
            }
            TStackSegment segment = stack.GetStackSegment();
            ui64 memoKey = SegmentMemoKey(node, segment.GetIndex().GetInternalIndex());

            auto [it, inserted] = segMemo.try_emplace(memoKey);
            if (!inserted) {
                // Deterministic replay: jump to the recorded end, advancing depth so later
                // segments see the right cap, and stop here if this segment was truncated.
                node = it->second.EndNode;
                depth += it->second.Length;
                if (it->second.Truncated) {
                    truncated = true;
                    break;
                }
            } else {
                // First time for this (startNode, segmentId): descend frame-by-frame,
                // truncating on the cap, then record the outcome (full or partial). The
                // iterator stays valid across the descent — it touches the trie, not segMemo.
                const ui32 startDepth = depth;
                for (TStackFrame frame : segment.GetFrames() | std::views::reverse) {
                    ui32 fi = frame.GetIndex().GetInternalIndex();
                    for (ui32 k = frameOff[fi]; k < frameOff[fi + 1]; ++k) {
                        if (depth >= depthCap) {
                            truncated = true;
                            break;
                        }
                        descend(frameFlat[k]);
                    }
                    if (truncated) {
                        break;
                    }
                }
                it->second = TSegmentOutcome{
                    .EndNode = node,
                    .Length = depth - startDepth,
                    .Truncated = truncated,
                };
                if (truncated) {
                    break;
                }
            }

            TStackFrame top = stack.GetTopFrame();
            ui32 tfi = top.GetIndex().GetInternalIndex();
            for (ui32 k = frameOff[tfi]; k < frameOff[tfi + 1]; ++k) {
                if (depth >= depthCap) {
                    truncated = true;
                    break;
                }
                descend(frameFlat[k]);
            }
        }
        if (truncated) {
            descend(truncatedDense);
        }

        builder.GetValue(node) += value;  // self-count at the leaf
    }

    builder.ReduceToRoot([](TFlameValue& parent, const TFlameValue& child) {
        parent += child;
    });
    auto [trie, remapping] = std::move(builder).Finish();
    if (nodeIdRemapping) {
        *nodeIdRemapping = std::move(remapping);
    }
    return {std::move(trie), std::move(denseToNode)};
}

////////////////////////////////////////////////////////////////////////////////

} // namespace NPerforator::NProfile
