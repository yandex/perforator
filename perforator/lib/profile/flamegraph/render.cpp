#include "build.h"
#include "render.h"

#include <perforator/lib/profile/merge.h>
#include <perforator/lib/profile/profile.h>
#include <perforator/lib/profile/well_known.h>
#include <perforator/lib/profile/trie/trie.h>

#include <library/cpp/containers/absl/flat_hash_map.h>

#include <contrib/libs/rapidjson/include/rapidjson/writer.h>
#include <contrib/libs/rapidjson/include/rapidjson/stringbuffer.h>

#include <library/cpp/iterator/enumerate.h>

#include <util/generic/hash.h>
#include <util/memory/pool.h>
#include <util/string/cast.h>

#include <algorithm>
#include <array>
#include <limits>
#include <type_traits>

namespace NPerforator::NProfile {

namespace {

////////////////////////////////////////////////////////////////////////////////

// String table for JSON output - pool provides stable memory-local storage
class TStringInterner {
public:
    TStringInterner()
        : Pool_(4096)
    {}

    ui32 Intern(TStringBuf s) {
        if (auto it = StringToId_.find(s); it != StringToId_.end()) {
            return it->second;
        }
        ui32 id = Strings_.size();
        TStringBuf interned = Pool_.AppendString(s);
        Strings_.push_back(interned);
        StringToId_.emplace(interned, id);
        return id;
    }

    // Intern a string that's guaranteed to outlive this interner (e.g., from profile)
    // Avoids copying to pool
    ui32 InternStable(TStringBuf s) {
        if (auto it = StringToId_.find(s); it != StringToId_.end()) {
            return it->second;
        }
        ui32 id = Strings_.size();
        Strings_.push_back(s);  // No copy - string is stable
        StringToId_.emplace(s, id);
        return id;
    }

    TStringBuf Get(ui32 id) const {
        return Strings_[id];
    }

    template<typename F>
    void ForEach(F&& f) const {
        for (TStringBuf s : Strings_) {
            f(s);
        }
    }

private:
    TMemoryPool Pool_;
    TVector<TStringBuf> Strings_;
    absl::flat_hash_map<TStringBuf, ui32> StringToId_;
};

// Common string IDs for rendering
struct TCommonStrings {
    using TCommonOriginIds = std::array<ui32, 4>;

    ui32 Empty;
    ui32 All;
    ui32 Container;
    ui32 Process;
    ui32 Thread;
    ui32 Signal;
    ui32 Native;
    TCommonOriginIds PreinternedOrigins;
    ui32 UnsymbolizedFunction;
    ui32 UnknownMapping;
    ui32 TruncatedStack;
    ui32 PrunedStack;
    ui32 Samples;
    ui32 Function;
    ui32 UnsymbolizedAddress;  // "??"

    static TCommonStrings Build(TStringInterner& table) {
        return TCommonStrings{
            .Empty = table.Intern(""),
            .All = table.Intern("all"),
            .Container = table.Intern("container"),
            .Process = table.Intern("process"),
            .Thread = table.Intern("thread"),
            .Signal = table.Intern("signal"),
            .Native = table.Intern("native"),
            .PreinternedOrigins = InternCommonOrigins(table),
            .UnsymbolizedFunction = table.Intern("<unsymbolized function>"),
            .UnknownMapping = table.Intern("<unknown mapping>"),
            .TruncatedStack = table.Intern("(truncated stack)"),
            .PrunedStack = table.Intern("(pruned stack)"),
            .Samples = table.Intern("samples"),
            .Function = table.Intern("Function"),
            .UnsymbolizedAddress = table.Intern("??"),
        };
    }

    static TCommonOriginIds InternCommonOrigins(TStringInterner& table) {
        TCommonOriginIds ids;
        static_assert(ids.size() <= std::size(FlameOriginNames));
        for (auto [i, id] : Enumerate(ids)) {
            id = table.InternStable(FlameOriginNames[i]);
        }
        return ids;
    }

    ui32 InternOrigin(TStringInterner& table, TStringBuf origin) const {
        for (ui32 id : PreinternedOrigins) {
            if (table.Get(id) == origin) {
                return id;
            }
        }
        return table.InternStable(origin);
    }
};

// Rendered node data
struct TRenderedNode {
    ui32 NameId;
    ui32 FileId;
    ui32 OriginId;
    ui32 KindId;
};

// Node renderer - converts raw IDs to interned strings
// Derives NodeKind from label keys at render time
class TNodeRenderer {
public:
    TNodeRenderer(
        const TProfile& profile,
        TStringInterner& stringTable,
        const TCommonStrings& common,
        const TWellKnownLabelKeyIds& keyIds,
        const NProto::NProfile::RenderOptions& options
    )
        : Profile_(profile)
        , StringTable_(stringTable)
        , Common_(common)
        , KeyIds_(keyIds)
        , Options_(options)
    {
        // Dense stringId -> output-id cache: a flat array indexed by the
        // profile's internal string index, replacing a hash map. One cache miss
        // per first-touch, none afterwards, and no hashing/probing on the hot path.
        StringIdCache_.assign(Profile_.Strings().size(), NotInterned);
    }

    // Intern a profile string, caching by dense string index to avoid rehashing on repeats.
    ui32 InternProfileString(TProfileString str) {
        TStringId id = str.GetIndex();
        if (!id.IsValid()) {
            return Common_.Empty;
        }
        ui32& slot = StringIdCache_[id.GetInternalIndex()];
        if (slot == NotInterned) {
            slot = StringTable_.InternStable(str.View());
        }
        return slot;
    }

    TRenderedNode Render(const TFlameNodeId& identity) {
        // Use index-based switch instead of std::visit to avoid lambda object creation overhead
        switch (identity.index()) {
        case 0:  // std::monostate (root)
            return TRenderedNode{
                .NameId = Common_.All,
                .FileId = Common_.Empty,
                .OriginId = Common_.Empty,
                .KindId = Common_.Empty,
            };
        case 1:  // TLabelId
            return RenderLabel(std::get<1>(identity));
        case 2:  // TFrameKey
            return RenderFrame(std::get<2>(identity));
        default:
            Y_UNREACHABLE();
        }
    }

private:
    TRenderedNode RenderLabel(TLabelId labelId) {
        TRenderedNode result{
            .NameId = Common_.Empty,
            .FileId = Common_.Empty,
            .OriginId = Common_.Empty,
            .KindId = Common_.Empty,
        };

        TLabel label = Profile_.Label(labelId);
        TStringId keyId = label.GetKey().GetIndex();
        auto labelType = KeyIds_.GetLabel(keyId);

        if (!labelType) {
            return result;
        }

        switch (*labelType) {
        case NProto::NProfile::Workload:
            result.NameId = InternProfileString(label.GetString());
            result.KindId = Common_.Container;
            break;
        case NProto::NProfile::ProcessId:
            result.NameId = StringTable_.Intern(ToString(label.GetNumber()));
            result.KindId = Common_.Process;
            break;
        case NProto::NProfile::ProcessCommand:
            result.NameId = InternProfileString(label.GetString());
            result.KindId = Common_.Process;
            break;
        case NProto::NProfile::ThreadId:
            result.NameId = StringTable_.Intern(ToString(label.GetNumber()));
            result.KindId = Common_.Thread;
            break;
        case NProto::NProfile::ThreadCommand:
            result.NameId = InternProfileString(label.GetString());
            result.KindId = Common_.Thread;
            break;
        case NProto::NProfile::SignalName:
            result.NameId = InternProfileString(label.GetString());
            result.KindId = Common_.Signal;
            break;
        default:
            break;
        }

        return result;
    }

    ui32 RenderOrigin(const TFlameFrameKey& frame) {
        if (frame.Kind == TFlameFrameKey::EKind::TruncatedStack) {
            return Common_.Empty;
        }
        if (frame.OriginId == TStringId::Zero()) {
            return Common_.Native;
        }
        auto [it, inserted] = OriginIds_.try_emplace(frame.OriginId);
        if (inserted) {
            it->second = Common_.InternOrigin(StringTable_, frame.GetOrigin(Profile_));
        }
        return it->second;
    }

    TRenderedNode RenderFrame(const TFlameFrameKey& frame) {
        frame.FormatFile(Profile_, Options_, FileBuffer_);
        return {
            .NameId = frame.NameId.IsValid()
                ? InternProfileString(Profile_.String(frame.NameId))
                : StringTable_.InternStable(frame.GetName(Profile_)),
            .FileId = FileBuffer_.empty() ? Common_.Empty : StringTable_.Intern(FileBuffer_),
            .OriginId = RenderOrigin(frame),
            .KindId = Common_.Empty,
        };
    }

    const TProfile& Profile_;
    TStringInterner& StringTable_;
    const TCommonStrings& Common_;
    const TWellKnownLabelKeyIds& KeyIds_;
    const NProto::NProfile::RenderOptions& Options_;
    TString FileBuffer_;
    absl::flat_hash_map<TStringId, ui32> OriginIds_;
    static constexpr ui32 NotInterned = std::numeric_limits<ui32>::max();
    TVector<ui32> StringIdCache_;  // Dense TStringId index → interned output ID
};

template <typename Writer, size_t N>
void WriteKey(Writer& writer, const char (&key)[N]) {
    writer.Key(key, N - 1);  // N includes null terminator
}

template <typename Writer>
void WriteNodeJson(
    Writer& writer,
    const TRenderedNode& rendered,
    i32 parentLevelIdx,
    i64 sampleCount,
    i64 eventCount
) {
    writer.StartObject();
    WriteKey(writer, "parentIndex");
    writer.Int(parentLevelIdx);
    WriteKey(writer, "textId");
    writer.Uint(rendered.NameId);
    WriteKey(writer, "sampleCount");
    writer.Int64(sampleCount);
    WriteKey(writer, "eventCount");
    writer.Int64(eventCount);
    WriteKey(writer, "frameOrigin");
    writer.Uint(rendered.OriginId);
    WriteKey(writer, "kind");
    writer.Uint(rendered.KindId);
    WriteKey(writer, "file");
    writer.Uint(rendered.FileId);
    writer.EndObject();
}

void RenderTrieToJson(
    const TFlameTrieResult& built,
    const TProfile& profile,
    const TWellKnownLabelKeyIds& keyIds,
    IOutputStream& out,
    const NProto::NProfile::RenderOptions& options,
    TValueTypeId sampleTypeIndex
) {
    const TFlameTrie& trie = built.Trie;
    const TVector<TFlameNodeId>& denseToNode = built.DenseToNode;
    TStringInterner stringTable;
    TCommonStrings common = TCommonStrings::Build(stringTable);

    TNodeRenderer renderer(profile, stringTable, common, keyIds, options);

    // Resolve each distinct identity once, on first encounter. Many trie nodes share an
    // identity (same frame in different call paths), so this avoids re-resolving it, and the
    // first-encounter order keeps string interning in BFS order (output ids stay stable).
    // A slot is empty until rendered; no real NameId is ever NotRendered (max ui32).
    static constexpr ui32 NotRendered = std::numeric_limits<ui32>::max();
    TVector<TRenderedNode> renderedByDense(denseToNode.size(), TRenderedNode{.NameId = NotRendered});
    auto renderDense = [&](ui32 d) -> const TRenderedNode& {
        TRenderedNode& slot = renderedByDense[d];
        if (slot.NameId == NotRendered) {
            slot = renderer.Render(denseToNode[d]);
        }
        return slot;
    };

    // Calculate minWeight threshold based on root event count
    const auto root = trie.Root();
    const auto& rootValue = root.GetValue();
    const i64 minEventThreshold = options.min_weight() > 0.0
        ? static_cast<i64>(rootValue.EventCount * options.min_weight())
        : 0;

    rapidjson::StringBuffer buffer;
    rapidjson::Writer<rapidjson::StringBuffer> writer(buffer);

    writer.StartObject();
    WriteKey(writer, "rows");
    writer.StartArray();

    // Level-order BFS traversal.
    // Each node is rendered exactly once (when first seen as a child, or the
    // root) and the TRenderedNode is carried through the BFS, so writing never
    // re-renders. Previously every node was rendered twice (once to sort it among
    // its siblings, once to write it as an entry).
    constexpr auto PrunedNodeMarker = std::numeric_limits<TFlameTrie::TIndex>::max();

    struct TLevelEntry {
        TFlameTrie::TIndex NodeIdx;  // PrunedNodeMarker => aggregated "(pruned stack)" node
        i32 ParentLevelIdx;
        TRenderedNode Rendered;  // pre-rendered, never recomputed
        i64 SampleCount;
        i64 EventCount;
    };

    TVector<TLevelEntry> currentLevel;
    TVector<TLevelEntry> nextLevel;
    TVector<TLevelEntry> children;  // reused per node for sibling sorting

    currentLevel.push_back({root.GetId(), -1, renderDense(root.GetKey()),
                            rootValue.SampleCount, rootValue.EventCount});

    const TStringBuf prunedStackName = stringTable.Get(common.PrunedStack);

    while (!currentLevel.empty()) {
        writer.StartArray();

        nextLevel.clear();

        for (size_t levelIdx = 0; levelIdx < currentLevel.size(); ++levelIdx) {
            const auto& entry = currentLevel[levelIdx];

            WriteNodeJson(writer, entry.Rendered, entry.ParentLevelIdx,
                         entry.SampleCount, entry.EventCount);

            if (entry.NodeIdx == PrunedNodeMarker) {
                continue;  // Pruned nodes have no children
            }

            auto node = trie.NodeAt(entry.NodeIdx);
            children.clear();
            i64 prunedSampleCount = 0;
            i64 prunedEventCount = 0;
            ui32 prunedOriginId = common.Native;  // Default, will be set to first pruned child's origin

            for (auto child = node.GetFirstChild(); !child.IsZero(); child = child.GetNextSibling()) {
                const auto& childValue = child.GetValue();
                if (minEventThreshold > 0 && childValue.EventCount < minEventThreshold) {
                    // Track origin from the first pruned child
                    if (prunedEventCount == 0) {
                        prunedOriginId = renderDense(child.GetKey()).OriginId;
                    }
                    prunedSampleCount += childValue.SampleCount;
                    prunedEventCount += childValue.EventCount;
                    continue;
                }
                // Render child once; it is carried unchanged into the next level.
                children.push_back({child.GetId(), static_cast<i32>(levelIdx),
                                    renderDense(child.GetKey()),
                                    childValue.SampleCount, childValue.EventCount});
            }

            // 90% of nodes have <=1 child — nothing to sort.
            if (children.size() > 1) std::sort(children.begin(), children.end(), [&](const TLevelEntry& a, const TLevelEntry& b) {
                if (a.Rendered.NameId != b.Rendered.NameId) {
                    return stringTable.Get(a.Rendered.NameId) < stringTable.Get(b.Rendered.NameId);
                }
                if (a.Rendered.FileId != b.Rendered.FileId) {
                    return stringTable.Get(a.Rendered.FileId) < stringTable.Get(b.Rendered.FileId);
                }
                return stringTable.Get(a.Rendered.OriginId) < stringTable.Get(b.Rendered.OriginId);
            });

            // "(pruned stack)" should be sorted alphabetically among siblings.
            auto pushPruned = [&] {
                nextLevel.push_back({
                    PrunedNodeMarker,
                    static_cast<i32>(levelIdx),
                    TRenderedNode{
                        .NameId = common.PrunedStack,
                        .FileId = 0,  // empty
                        .OriginId = prunedOriginId,
                        .KindId = common.Function,
                    },
                    prunedSampleCount,
                    prunedEventCount,
                });
            };

            bool prunedAdded = false;
            for (auto& child : children) {
                if (!prunedAdded && prunedEventCount > 0 &&
                    prunedStackName < stringTable.Get(child.Rendered.NameId))
                {
                    pushPruned();
                    prunedAdded = true;
                }
                nextLevel.push_back(std::move(child));
            }

            if (!prunedAdded && prunedEventCount > 0) {
                pushPruned();
            }
        }

        writer.EndArray();
        if (buffer.GetSize() >= 64 * 1024) {
            out.Write(buffer.GetString(), buffer.GetSize());
            buffer.Clear();
        }
        currentLevel.swap(nextLevel);
    }

    writer.EndArray();

    // Intern eventType BEFORE writing stringTable (so it's included in the output)
    TValueType valueType = profile.ValueType(sampleTypeIndex);
    TString eventType = TString{valueType.GetType().View()} + "." + valueType.GetUnit().View();
    ui32 eventTypeId = stringTable.Intern(eventType);

    WriteKey(writer, "stringTable");
    writer.StartArray();
    stringTable.ForEach([&writer](TStringBuf s) {
        writer.String(s.data(), s.size());
    });
    writer.EndArray();

    WriteKey(writer, "meta");
    writer.StartObject();
    WriteKey(writer, "version");
    writer.Int(2);
    WriteKey(writer, "eventType");
    writer.Uint(eventTypeId);
    WriteKey(writer, "frameType");
    writer.Uint(common.Function);
    writer.EndObject();

    writer.EndObject();

    out.Write(buffer.GetString(), buffer.GetSize());
}

} // namespace

////////////////////////////////////////////////////////////////////////////////


// Reshape the input into render form: strip garbage root frames, sanitize thread
// names, and (unless line numbers are requested) collapse source locations.
NProto::NProfile::Profile NormalizeProfileForRender(
    const NProto::NProfile::Profile& profile,
    const NProto::NProfile::MergeOptions& mergeOptions
) {
    NProto::NProfile::Profile merged;
    MergeProfiles({&profile, 1}, &merged, mergeOptions);
    return merged;
}

void RenderFlameGraphJson(
    const NProto::NProfile::Profile& profile,
    IOutputStream& out,
    const NProto::NProfile::RenderOptions& options,
    NProto::NProfile::MergeOptions mergeOptions
) {
    mergeOptions.set_ignore_source_locations(!options.show_line_numbers());
    auto merged = NormalizeProfileForRender(profile, mergeOptions);
    const TProfile mergedProfile{&merged};

    auto keyIds = TWellKnownLabelKeyIds::Build(mergedProfile);
    TValueTypeId sampleTypeIndex = GuessDefaultSampleType(mergedProfile);

    auto built = BuildFlameTrie(mergedProfile, options, sampleTypeIndex);
    RenderTrieToJson(built, mergedProfile, keyIds, out, options, sampleTypeIndex);
}

////////////////////////////////////////////////////////////////////////////////

} // namespace NPerforator::NProfile
