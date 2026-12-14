#include <perforator/lib/profile/trie/trie.h>

#include <library/cpp/testing/gtest/gtest.h>

#include <concepts>
#include <memory>

using namespace NPerforator::NProfile;

TEST(TTrie, Basic) {
    TTrieBuilder<int> builder{42};
    const auto root = builder.RootId();
    EXPECT_EQ(builder.GetKey(root), 42);
    auto [trie, remapping] = std::move(builder).Finish();

    EXPECT_EQ(trie.NodeCount(), 1u);
    ASSERT_EQ(remapping.size(), 1u);
    EXPECT_EQ(remapping[root], trie.Root().GetId());
    EXPECT_EQ(trie.RootId(), trie.Root().GetId());
    EXPECT_EQ(trie.Root().GetKey(), 42);
    EXPECT_EQ(trie.Root().GetSubtreeEnd(), 1u);
    EXPECT_TRUE(trie.Root().GetFirstChild().IsZero());
    EXPECT_TRUE(trie.Root().GetNextSibling().IsZero());
    EXPECT_TRUE(trie.Root().GetParent().IsZero());
}

namespace {

template <size_t InlineCapacity>
void CheckInlineChildren() {
    TTrieBuilder<ui32, i64, ui32, InlineCapacity> builder;
    for (ui32 i = 1; i <= 3; ++i) {
        auto id = builder.GetOrCreateChild(builder.RootId(), i);
        builder.GetValue(id) += i;
        EXPECT_EQ(builder.GetKey(id), i);
    }
    for (ui32 i = 1; i <= 3; ++i) {
        EXPECT_EQ(builder.GetOrCreateChild(builder.RootId(), i), i);
    }
    EXPECT_EQ(builder.NodeCount(), 4u);
    auto [trie, remapping] = std::move(builder).Finish();
    ASSERT_THAT(remapping, testing::ElementsAre(trie.RootId(), 3u, 2u, 1u));
    for (ui32 i = 1; i <= 3; ++i) {
        EXPECT_EQ(trie.NodeAt(remapping[i]).GetValue(), i);
    }
}

}

TEST(TTrie, GetOrCreateIsIdempotent) {
    CheckInlineChildren<1>();
    CheckInlineChildren<2>();
    CheckInlineChildren<3>();
    CheckInlineChildren<4>();
}

TEST(TTrie, DeepTree) {
    constexpr ui32 depth = 100000;
    TTrieBuilder<ui32> builder;
    auto id = builder.RootId();
    for (ui32 i = 1; i <= depth; ++i) {
        id = builder.GetOrCreateChild(id, i);
    }

    auto [trie, remapping] = std::move(builder).Finish();
    EXPECT_EQ(trie.NodeCount(), depth + 1);
    auto leaf = trie.NodeAt(remapping[id]);
    EXPECT_EQ(leaf.GetKey(), depth);
    EXPECT_TRUE(leaf.GetFirstChild().IsZero());
    ui32 count = 0;
    for (auto node = leaf; !node.IsZero(); node = node.GetParent()) {
        ++count;
    }
    EXPECT_EQ(count, depth);
    EXPECT_EQ(trie.NodeAt(depth / 2).GetSubtreeEnd(), depth + 1);
}

TEST(TTrie, PreorderAndSubtreeBounds) {
    TTrieBuilder<int, i64> builder;
    auto left = builder.GetOrCreateChild(builder.RootId(), 1);
    auto right = builder.GetOrCreateChild(builder.RootId(), 2);
    auto a = builder.GetOrCreateChild(left, 3);
    auto b = builder.GetOrCreateChild(right, 3);
    auto c = builder.GetOrCreateChild(left, 4);
    builder.GetValue(left) = 10;
    builder.GetValue(a) = 30;
    builder.GetValue(b) = 40;
    builder.GetValue(c) = 50;
    builder.ReduceToRoot([](i64& parent, i64 child) { parent += child; });

    auto [trie, remapping] = std::move(builder).Finish();
    ASSERT_THAT(remapping, testing::ElementsAre(trie.RootId(), 3u, 1u, 5u, 2u, 4u));
    EXPECT_EQ(trie.Root().GetValue(), 130);
    EXPECT_EQ(trie.NodeAt(remapping[right]).GetSubtreeEnd(), remapping[left]);
    EXPECT_TRUE(trie.SubtreeContains(remapping[right], remapping[right]));
    EXPECT_TRUE(trie.SubtreeContains(remapping[right], remapping[b]));
    EXPECT_FALSE(trie.SubtreeContains(remapping[right], remapping[left]));
    EXPECT_FALSE(trie.SubtreeContains(remapping[left], remapping[b]));
    EXPECT_EQ(trie.NodeAt(remapping[a]).GetParent().GetId(), remapping[left]);
    EXPECT_EQ(trie.NodeAt(remapping[b]).GetParent().GetId(), remapping[right]);

    TVector<i64> values;
    for (auto node : trie.NodeAt(remapping[left]).Subtree()) {
        values.push_back(node.GetValue());
    }
    EXPECT_EQ(values, (TVector<i64>{90, 50, 30}));
}

TEST(TTrie, SiblingTraversal) {
    TTrieBuilder<int> builder;
    for (int i = 1; i <= 3; ++i) {
        auto child = builder.GetOrCreateChild(builder.RootId(), i);
        builder.GetOrCreateChild(child, 42);
    }
    auto [trie, _] = std::move(builder).Finish();

    TVector<int> children;
    for (auto child = trie.Root().GetFirstChild(); !child.IsZero(); child = child.GetNextSibling()) {
        children.push_back(child.GetKey());
    }
    EXPECT_EQ(children, (TVector<int>{3, 2, 1}));
}

TEST(TTrie, MoveOnlyValues) {
    TTrieBuilder<int, std::unique_ptr<int>> builder;
    auto child = builder.GetOrCreateChild(builder.RootId(), 42);
    builder.GetValue(child) = std::make_unique<int>(17);
    auto [trie, remapping] = std::move(builder).Finish();
    const auto& value = trie.NodeAt(remapping[child]).GetValue();
    ASSERT_NE(value, nullptr);
    EXPECT_EQ(*value, 17);
}

TEST(TTrie, ExclusiveEndFitsIndex) {
    using TBuilder = TTrieBuilder<int, int, ui8>;
    TBuilder builder;
    static_assert(std::same_as<decltype(builder.RootId()), ui8>);
    static_assert(std::same_as<TBuilder::TIndex, TBuilder::TTree::TIndex>);
    for (int i = 1; i < 255; ++i) {
        builder.GetOrCreateChild(builder.RootId(), i);
    }
    EXPECT_THROW(builder.GetOrCreateChild(builder.RootId(), 255), yexception);
    EXPECT_EQ(builder.GetOrCreateChild(builder.RootId(), 2), 2);
    auto [trie, _] = std::move(builder).Finish();
    static_assert(std::same_as<decltype(trie.RootId()), ui8>);
    EXPECT_EQ(trie.Root().GetSubtreeEnd(), 255);
}

namespace {

struct alignas(64) TKey {
    TKey() = delete;

    explicit TKey(int value)
        : Value(std::make_shared<int>(value))
    {}

    bool operator==(const TKey& other) const {
        return *Value == *other.Value;
    }

    template <typename H>
    friend H AbslHashValue(H hash, const TKey& key) {
        return H::combine(std::move(hash), *key.Value);
    }

    std::shared_ptr<int> Value;
};

}

TEST(TTrie, NonDefaultKeysAndObjectLifetimes) {
    TVector<std::weak_ptr<int>> values;
    {
        TKey rootKey{-1};
        TTrieBuilder<TKey, i64> builder{rootKey};
        EXPECT_EQ(rootKey.Value.use_count(), 2);
        values.push_back(rootKey.Value);
        for (int i = 0; i < 128; ++i) {
            TKey key{i};
            auto child = builder.GetOrCreateChild(builder.RootId(), key);
            builder.GetValue(child) = i;
            EXPECT_EQ(child, builder.GetOrCreateChild(builder.RootId(), TKey{i}));
            EXPECT_EQ(reinterpret_cast<uintptr_t>(&builder.GetKey(child)) % alignof(TKey), 0u);
            values.push_back(key.Value);
        }
        auto copy = builder;
        auto moved = std::move(copy);
        moved.GetOrCreateChild(moved.RootId(), TKey{128});
        EXPECT_EQ(builder.NodeCount(), 129u);
        EXPECT_EQ(moved.NodeCount(), 130u);
        auto [trie, _] = std::move(builder).Finish();
        int count = 0;
        for (auto child = trie.Root().GetFirstChild(); !child.IsZero(); child = child.GetNextSibling()) {
            EXPECT_EQ(reinterpret_cast<uintptr_t>(&child.GetKey()) % alignof(TKey), 0u);
            EXPECT_EQ(child.GetValue(), *child.GetKey().Value);
            ++count;
        }
        EXPECT_EQ(count, 128);
        for (const auto& value : values) {
            EXPECT_FALSE(value.expired());
        }
    }
    for (const auto& value : values) {
        EXPECT_TRUE(value.expired());
    }
}

TEST(TTrie, InsertsUsingKeyFromOwnStorage) {
    TTrieBuilder<TKey> builder{TKey{42}};
    auto node = builder.RootId();
    for (int i = 0; i < 1024; ++i) {
        node = builder.GetOrCreateChild(node, builder.GetKey(builder.RootId()));
        EXPECT_EQ(*builder.GetKey(node).Value, 42);
    }
    EXPECT_EQ(builder.NodeCount(), 1025u);
}
