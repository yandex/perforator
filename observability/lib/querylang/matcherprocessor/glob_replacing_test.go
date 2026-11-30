package matcherprocessor_test

import (
	"math/big"
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"github.com/yandex/perforator/observability/lib/querylang"
	"github.com/yandex/perforator/observability/lib/querylang/condition"
	"github.com/yandex/perforator/observability/lib/querylang/matcherprocessor"
)

func TestGlobReplacing(t *testing.T) {
	tests := []struct {
		input    querylang.Matcher
		expected querylang.Matcher
	}{

		// replace glob with eq
		{
			input: querylang.Matcher{
				Field: "1",
				Conditions: []*querylang.Condition{
					{
						Value:    querylang.String{Value: "bar"},
						Operator: condition.Glob,
					},
				},
			},
			expected: querylang.Matcher{
				Conditions: []*querylang.Condition{
					{
						Value:    querylang.String{Value: "bar"},
						Operator: condition.Eq,
					},
				},
			},
		},

		// replace glob with regex
		{
			input: querylang.Matcher{
				Field: "2",
				Conditions: []*querylang.Condition{
					{
						Value:    querylang.String{Value: "b*r"},
						Operator: condition.Glob,
					},
					{
						Value:    querylang.String{Value: "ba?"},
						Operator: condition.Glob,
					},
				},
			},
			expected: querylang.Matcher{
				Conditions: []*querylang.Condition{
					{
						Value:    querylang.String{Value: "^b.*r$"},
						Operator: condition.Regex,
					},
					{
						Value:    querylang.String{Value: "^ba.$"},
						Operator: condition.Regex,
					},
				},
			},
		},

		// do not replace equal
		{
			input: querylang.Matcher{
				Field: "4",
				Conditions: []*querylang.Condition{
					{
						Value:    querylang.String{Value: "b*r"},
						Operator: condition.Eq,
					},
					{
						Value:    querylang.String{Value: "ba?"},
						Operator: condition.Eq,
					},
				},
			},
			expected: querylang.Matcher{
				Conditions: []*querylang.Condition{
					{
						Value:    querylang.String{Value: "b*r"},
						Operator: condition.Eq,
					},
					{
						Value:    querylang.String{Value: "ba?"},
						Operator: condition.Eq,
					},
				},
			},
		},

		// do not replace regex
		{
			input: querylang.Matcher{
				Field: "4",
				Conditions: []*querylang.Condition{
					{
						Value:    querylang.String{Value: "^b*r"},
						Operator: condition.Regex,
					},
					{
						Value:    querylang.String{Value: "ba.?$"},
						Operator: condition.Regex,
					},
				},
			},
			expected: querylang.Matcher{
				Conditions: []*querylang.Condition{
					{
						Value:    querylang.String{Value: "^b*r"},
						Operator: condition.Regex,
					},
					{
						Value:    querylang.String{Value: "ba.?$"},
						Operator: condition.Regex,
					},
				},
			},
		},

		// do nothing with non string fields
		{
			input: querylang.Matcher{
				Field: "4",
				Conditions: []*querylang.Condition{
					{
						Value:    querylang.Duration{Value: time.Hour},
						Operator: condition.Glob,
					},
					{
						Value:    querylang.Int{Value: big.NewInt(42)},
						Operator: condition.Glob,
					},
				},
			},
			expected: querylang.Matcher{
				Conditions: []*querylang.Condition{
					{
						Value:    querylang.Duration{Value: time.Hour},
						Operator: condition.Glob,
					},
					{
						Value:    querylang.Int{Value: big.NewInt(42)},
						Operator: condition.Glob,
					},
				},
			},
		},
	}

	for _, test := range tests {
		t.Run(test.input.Field, func(t *testing.T) {
			actualMatcher, err := matcherprocessor.ReplaceGlobByRegexp(&test.input)
			require.NoError(t, err)

			assert.Equal(t, len(test.expected.Conditions), len(actualMatcher.Conditions))

			for i, actual := range actualMatcher.Conditions {

				expected := test.expected.Conditions[i]

				assert.Equal(t, expected.Operator, actual.Operator)
				assert.Equal(t, expected.Value.Repr(), actual.Value.Repr())

			}

		})
	}
}
