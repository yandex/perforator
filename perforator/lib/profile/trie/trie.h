#pragma once

#include <library/cpp/containers/absl/flat_hash_map.h>

#include <util/generic/vector.h>
#include <util/generic/yexception.h>
#include <util/system/compiler.h>

#include <array>
#include <concepts>
#include <cstddef>
#include <iterator>
#include <ranges>
#include <tuple>
#include <utility>
#include <variant>

namespace NPerforator::NProfile {

template <typename TKey, typename TValue = std::monostate, std::integral Index = ui32>
class TTrie {
    class TChildIterator;

public:
    using TIndex = Index;

    class TNode {
    public:
        TIndex GetId() const {
            return Id_;
        }

        const TKey& GetKey() const {
            return Trie_->Nodes_[Id_].Key;
        }

        const TValue& GetValue() const {
            return Trie_->Nodes_[Id_].Value;
        }

        TIndex GetSubtreeEndId() const {
            return Trie_->SubtreeEnd_[Id_];
        }

        TNode GetParent() const {
            return {Trie_, Trie_->Nodes_[Id_].Parent};
        }

        auto Children() const {
            return std::ranges::subrange(
                TChildIterator{Trie_, static_cast<TIndex>(Id_ + 1)},
                TChildIterator{Trie_, GetSubtreeEndId()});
        }

    private:
        friend class TTrie;
        friend class TChildIterator;

        TNode(const TTrie* trie, TIndex id)
            : Trie_(trie)
            , Id_(id)
        {}

        const TTrie* Trie_;
        TIndex Id_;
    };

    static constexpr TIndex RootId() {
        return 0;
    }

    TIndex NodeCount() const {
        return Nodes_.size();
    }

    TNode Root() const & Y_LIFETIME_BOUND {
        return {this, RootId()};
    }

    TNode NodeAt(TIndex id) const & Y_LIFETIME_BOUND {
        Y_ENSURE(std::in_range<size_t>(id) && id < NodeCount(), "Node outside the trie");
        return {this, id};
    }

    TNode Root() const && = delete;
    TNode NodeAt(TIndex) const && = delete;

private:
    template <typename, typename, std::integral, size_t>
    friend class TTrieBuilder;

    class TChildIterator {
    public:
        using value_type = TNode;
        using difference_type = std::ptrdiff_t;
        using iterator_concept = std::forward_iterator_tag;

        TChildIterator() = default;

        TChildIterator(const TTrie* trie, TIndex id)
            : Trie_(trie)
            , Id_(id)
        {}

        TNode operator*() const {
            return {Trie_, Id_};
        }

        TChildIterator& operator++() {
            Id_ = Trie_->SubtreeEnd_[Id_];
            return *this;
        }

        TChildIterator operator++(int) {
            auto previous = *this;
            ++*this;
            return previous;
        }

        bool operator==(const TChildIterator&) const = default;

    private:
        const TTrie* Trie_ = nullptr;
        TIndex Id_ = RootId();
    };

    struct TNodeData {
        TKey Key;
        TIndex Parent;
        [[no_unique_address]] TValue Value{};
    };

    TTrie() = default;

    TVector<TNodeData> Nodes_;
    TVector<TIndex> SubtreeEnd_;
};

template <typename TKey, typename TValue = std::monostate, std::integral Index = ui32, size_t InlineCapacity = 1>
class TTrieBuilder {
public:
    using TIndex = Index;
    using TTree = TTrie<TKey, TValue, TIndex>;

private:
    static_assert(InlineCapacity > 0);

    using TNodeData = typename TTree::TNodeData;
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

    TIndex GetParentId(TIndex id) const {
        return Nodes_[id].Parent;
    }

    const TKey& GetKey(TIndex id) const Y_LIFETIME_BOUND {
        return Nodes_[id].Key;
    }

    TValue& GetValue(TIndex id) Y_LIFETIME_BOUND {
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

    std::tuple<TTree, TVector<TIndex>> Finish() && {
        OtherChildren_ = {};
        InlineChildren_ = TVector<TChildSlots>{};

        TTree trie;
        TVector<TIndex> remapping(NodeCount());
        BuildPreorder(trie, remapping);

        Nodes_ = TVector<TNodeData>{};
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

    TVector<TNodeData> Nodes_;
    TVector<TChildSlots> InlineChildren_{{}};
    absl::flat_hash_map<std::pair<TIndex, TKey>, TIndex> OtherChildren_;
};

} // namespace NPerforator::NProfile
