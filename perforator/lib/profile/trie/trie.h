#pragma once

#include <library/cpp/containers/absl/flat_hash_map.h>

#include <util/generic/vector.h>
#include <util/generic/yexception.h>

#include <array>
#include <concepts>
#include <ranges>
#include <tuple>
#include <utility>
#include <variant>

namespace NPerforator::NProfile {

template <typename TKey, typename TValue = std::monostate, std::integral Index = ui32>
class TTrie {
public:
    using TIndex = Index;

private:
    struct TEntry {
        TKey Key;
        TIndex Parent;
        [[no_unique_address]] TValue Value{};
    };

public:
    class TNode {
    public:
        TNode(const TTrie* trie, TIndex id)
            : Trie_{trie}
            , Id_{id}
        {}

        TIndex GetId() const {
            return Id_;
        }

        bool IsZero() const {
            return Id_ == 0;
        }

        const TKey& GetKey() const {
            return Trie_->Nodes_[Id_].Key;
        }

        const TValue& GetValue() const {
            return Trie_->Nodes_[Id_].Value;
        }

        TIndex GetSubtreeEnd() const {
            return Trie_->SubtreeEnd_[Id_];
        }

        TNode GetParent() const {
            return {Trie_, Trie_->Nodes_[Id_].Parent};
        }

        TNode GetFirstChild() const {
            TIndex child = Id_ + 1;
            return {Trie_, child < GetSubtreeEnd() ? child : TIndex{}};
        }

        TNode GetNextSibling() const {
            TIndex next = GetSubtreeEnd();
            return {Trie_, next < GetParent().GetSubtreeEnd() ? next : TIndex{}};
        }

        auto Subtree() const {
            return std::views::iota(Id_, GetSubtreeEnd())
                | std::views::transform([trie = Trie_](TIndex id) { return trie->NodeAt(id); });
        }

    private:
        const TTrie* Trie_;
        TIndex Id_;
    };

    static constexpr TIndex RootId() {
        return 0;
    }

    TNode Root() const {
        return NodeAt(RootId());
    }

    TNode NodeAt(TIndex id) const {
        return {this, id};
    }

    TIndex NodeCount() const {
        return Nodes_.size();
    }

    bool SubtreeContains(TIndex rootId, TIndex nodeId) const {
        return rootId <= nodeId && nodeId < SubtreeEnd_[rootId];
    }

private:
    template <typename, typename, std::integral, size_t>
    friend class TTrieBuilder;

    TTrie() = default;

    TVector<TEntry> Nodes_;
    TVector<TIndex> SubtreeEnd_;
};

template <typename TKey, typename TValue = std::monostate, std::integral Index = ui32, size_t InlineCapacity = 1>
class TTrieBuilder {
public:
    using TIndex = Index;
    using TTree = TTrie<TKey, TValue, TIndex>;

private:
    static_assert(InlineCapacity > 0);

    using TEntry = typename TTree::TEntry;
    using TChildSlots = std::array<TIndex, InlineCapacity>;

public:
    explicit TTrieBuilder(const TKey& rootKey = {}) {
        Nodes_.push_back({rootKey, RootId()});
    }

    static constexpr TIndex RootId() {
        return TTree::RootId();
    }

    TIndex NodeCount() const {
        return Nodes_.size();
    }

    const TKey& GetKey(TIndex id) const {
        return Nodes_[id].Key;
    }

    TValue& GetValue(TIndex id) {
        return Nodes_[id].Value;
    }

    TIndex GetOrCreateChild(TIndex parent, const TKey& key) {
        for (size_t i = 0; i < InlineCapacity; ++i) {
            TIndex child = InlineChildren_[parent][i];
            if (!child) {
                TIndex id = CreateNode(parent, key);
                InlineChildren_[parent][i] = id;
                return id;
            }
            if (Nodes_[child].Key == key) {
                return child;
            }
        }
        auto& child = OtherChildren_[{parent, key}];
        if (!child) {
            child = CreateNode(parent, key);
        }
        return child;
    }

    template <typename TCombine>
    void ReduceToRoot(TCombine combine) {
        for (TIndex i = NodeCount(); i-- > 1;) {
            auto& node = Nodes_[i];
            combine(Nodes_[node.Parent].Value, node.Value);
        }
    }

    std::tuple<TTree, TVector<TIndex>> Finish() && {
        OtherChildren_ = {};
        InlineChildren_ = TVector<TChildSlots>{};

        TTree trie;
        TVector<TIndex> remapping(NodeCount());
        BuildPreorder(trie, remapping);

        Nodes_ = TVector<TEntry>{};
        return {std::move(trie), std::move(remapping)};
    }

private:
    TIndex CreateNode(TIndex parent, const TKey& key) {
        Y_ENSURE(std::in_range<TIndex>(Nodes_.size() + 1), "Too many trie nodes");
        TIndex id = NodeCount();
        Nodes_.push_back({key, parent});
        InlineChildren_.push_back({});
        return id;
    }

    void BuildPreorder(TTree& trie, TVector<TIndex>& remapping) {
        TVector<TIndex> nextSibling(NodeCount());
        for (TIndex i = 1; i < NodeCount(); ++i) {
            auto& firstChild = remapping[Nodes_[i].Parent];
            nextSibling[i] = firstChild;
            firstChild = i;
        }

        trie.Nodes_.reserve(NodeCount());
        trie.SubtreeEnd_.yresize(NodeCount());

        auto id = RootId();
        for (;;) {
            auto& node = Nodes_[id];
            TIndex firstChild = remapping[id];
            remapping[id] = trie.NodeCount();
            trie.Nodes_.push_back({std::move(node.Key), remapping[node.Parent], std::move(node.Value)});

            if (firstChild) {
                id = firstChild;
                continue;
            }

            for (;;) {
                trie.SubtreeEnd_[remapping[id]] = trie.NodeCount();
                if (id == RootId()) {
                    return;
                }
                if (nextSibling[id]) {
                    id = nextSibling[id];
                    break;
                }
                id = Nodes_[id].Parent;
            }
        }
    }

    TVector<TEntry> Nodes_;
    TVector<TChildSlots> InlineChildren_{{}};
    absl::flat_hash_map<std::pair<TIndex, TKey>, TIndex> OtherChildren_;
};

} // namespace NPerforator::NProfile
