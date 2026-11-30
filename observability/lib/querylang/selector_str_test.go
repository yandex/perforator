package querylang_test

import (
	"strings"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"github.com/yandex/perforator/observability/lib/querylang"
	"github.com/yandex/perforator/observability/lib/querylang/condition"
	parserv2 "github.com/yandex/perforator/observability/lib/querylang/parser/v2"
)

func TestSelectorToString(t *testing.T) {
	parser := parserv2.NewParser()

	for _, tc := range []struct {
		Query    string
		Expected string
	}{
		{
			Query:    `{a = "b"}`,
			Expected: `{"a" = "b"}`,
		},
		{
			Query:    `{a != "b"}`,
			Expected: `{"a" != "b"}`,
		},
		{
			// Smartquote
			Query:    `{a != 'a"|b'}`,
			Expected: `{"a" != "b", "a" != 'a"'}`,
		},
		{
			// Smartquote
			Query:    `{a = 'b|a"'}`,
			Expected: `{"a" = 'a"|b'}`,
		},
		{
			Query:    `{a =~ "b"}`,
			Expected: `{"a" =~ "b"}`,
		},
		{
			Query:    `{a = "b", a = "c"}`,
			Expected: `{"a" = "b", "a" = "c"}`,
		},
		{
			Query:    `{a = "c", a = "b"}`,
			Expected: `{"a" = "b", "a" = "c"}`,
		},
		{
			Query:    `{b = "b", a = "c"}`,
			Expected: `{"a" = "c", "b" = "b"}`,
		},
		{
			Query:    `{service = "world|hello", cluster = "production", project = "logging-predev"}`,
			Expected: `{"project" = "logging-predev", "cluster" = "production", "service" = "hello|world"}`,
		},
		{
			Query:    `{service = "hello", cluster = "production", project = "logging-predev", service = "world"}`,
			Expected: `{"project" = "logging-predev", "cluster" = "production", "service" = "hello", "service" = "world"}`,
		},
		{
			Query:    `{a == "*"}`,
			Expected: `{"a" == "*"}`,
		},
		{
			Query:    `{a = "*"}`,
			Expected: `{"a" = "*"}`,
		},
		{
			Query:    `{a != "-"}`,
			Expected: `{"a" = "*"}`,
		},
		{
			Query:    `{a != "a|b"}`,
			Expected: `{"a" != "a", "a" != "b"}`,
		},
		{
			Query:    `{a == "hello", a == "world", a == "escaped*", a == "escaped ", a == "excluded?", a == "like|or|", a == "-"}`,
			Expected: `{"a" = "escaped ", "a" = "hello", "a" = "world", "a" == "-", "a" == "escaped*", "a" == "excluded?", "a" == "like|or|"}`,
		},
		{
			Query:    `{a !== "a|b", b !== "a*"}`,
			Expected: `{"a" !== "a|b", "b" !== "a*"}`,
		},
		{
			Query:    `{a = "a|*|?"}`,
			Expected: `{"a" = "*|?|a"}`,
		},
		{
			Query:    `{a = "a|b|c*|*|-"}`,
			Expected: `{"a" = "*|-|a|b|c*"}`,
		},
		{
			Query:    `{a != "a|b|c*|*|-"}`,
			Expected: `{"a" != "a", "a" != "b", "a" != "c*", "a" = "*", "a" = "-"}`,
		},
		{
			// Not sorted 'a' and '*' -> no 'OR' operator
			Query:    `{a =~ "a|*"}`,
			Expected: `{"a" =~ "a|*"}`,
		},
		{
			// Not sorted 'a' and '*' -> no 'OR' operator
			Query:    `{a !~ "a|*"}`,
			Expected: `{"a" !~ "a|*"}`,
		},
		{
			Query:    `{count = 400}`,
			Expected: `{"count" = 400}`,
		},
	} {
		t.Run(tc.Query, func(t *testing.T) {
			s := selectorReprStable(t, parser, tc.Query)

			assert.Equal(t, tc.Expected, s)

			s2 := selectorReprStable(t, parser, s)

			assert.Equal(t, s, s2)
		})
	}
}

func TestSelectorStability(t *testing.T) {
	for _, tc := range [][]string{
		{
			`{a != "a|b", a != "c|d"}`,
			`{a != "a|d", a != "c|b"}`,
		},
		{
			`{a != "a|b", a = "c"}`,
			`{a != "a", a = "c", a != "b"}`,
		},
	} {
		t.Run(strings.Join(tc, ", "), func(t *testing.T) {
			parser := parserv2.NewParser()
			origin := make(map[string]struct{}, len(tc))
			for _, query := range tc {
				str := selectorReprStable(t, parser, query)
				origin[str] = struct{}{}
			}
			require.Len(t, origin, 1)
		})
	}
}

func selectorReprStable(t *testing.T, parser querylang.Parser, query string) string {
	selector, err := parser.ParseSelector(query)
	require.NoError(t, err)
	selector.SortMatchers("project", "cluster", "service")
	s, err := selector.ToString()
	require.NoError(t, err)
	return s
}

func TestImpossibleSelectors(t *testing.T) {
	for _, tc := range []querylang.Selector{
		{
			Matchers: []*querylang.Matcher{
				{
					Field:    "a",
					Operator: querylang.OR,
					Conditions: []*querylang.Condition{
						{
							Operator: condition.Eq,
							Inverse:  true,
							Value:    querylang.String{Value: "hello"},
						},
						{
							Operator: condition.Regex,
							Inverse:  false,
							Value:    querylang.String{Value: "hello|world.*"},
						},
					},
				},
			},
		},
	} {
		t.Run(tc.Repr(), func(t *testing.T) {
			s, err := tc.ToString()
			assert.Error(t, err)
			assert.Empty(t, s)
		})
	}
}
