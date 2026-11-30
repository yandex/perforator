package querylangopsalpha_test

import (
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"github.com/yandex/perforator/observability/lib/querylang"
	"github.com/yandex/perforator/observability/lib/querylang/condition"
	parserv2 "github.com/yandex/perforator/observability/lib/querylang/parser/v2"
	"github.com/yandex/perforator/observability/lib/querylang/querylangopsalpha"
)

func BenchmarkMatching(b *testing.B) {
	parser := parserv2.NewParser()
	selector, err := parser.ParseSelector(`{project = "logging", service = "query", xyz = "123"}`)
	require.NoError(b, err)

	for i := 0; i < b.N; i++ {
		querylangopsalpha.Match(
			selector,
			func(key string) (string, bool) {
				switch key {
				case "project":
					return "logging", true
				case "service":
					return "query", true
				default:
					return "", false
				}
			},
			func(actual string, exists bool, op condition.ConditionType, expected querylang.Value) bool {
				return exists && actual == expected.(querylang.String).Value
			},
		)
	}
}

func TestMatching(t *testing.T) {
	parser := parserv2.NewParser()
	selector, err := parser.ParseSelector(`{project = "x1|x2", service != "y1|y2"}`)
	require.NoError(t, err)

	currentProject := ""
	currentService := ""
	getter := func(key string) (string, bool) {
		switch key {
		case "project":
			return currentProject, true
		case "service":
			return currentService, true
		}
		panic("unknown key")
	}

	checker := func(actual string, exists bool, op condition.ConditionType, expected querylang.Value) bool {
		if op == condition.Eq {
			return exists && actual == expected.(querylang.String).Value
		}
		panic("unexpected operator")
	}

	t.Run("true_true", func(t *testing.T) {
		currentProject = "x2"
		currentService = "whatever"
		assert.True(t, querylangopsalpha.Match(selector, getter, checker))
	})
	t.Run("false_true", func(t *testing.T) {
		currentProject = "unknown"
		currentService = "whatever"
		assert.False(t, querylangopsalpha.Match(selector, getter, checker))
	})
	t.Run("true_false", func(t *testing.T) {
		currentProject = "x1"
		currentService = "y1"
		assert.False(t, querylangopsalpha.Match(selector, getter, checker))
	})
	t.Run("false_false", func(t *testing.T) {
		currentProject = "unknown"
		currentService = "y1"
		assert.False(t, querylangopsalpha.Match(selector, getter, checker))
	})
}
