package matcherprocessor

import (
	"regexp"
	"strings"

	"github.com/yandex/perforator/observability/lib/querylang"
	"github.com/yandex/perforator/observability/lib/querylang/condition"
)

// Querylang parser v2 parse '|' glob operator as two conditions with 'or' operator
// In querylang.Condition can remain only '*' and '?' glob symbols
// If we have '*' or '?' in value, we replace operator to 'regex' and replace '*' and '?' to regexp analogs
// If we don't have - we replace operator to 'eq'
func ReplaceGlobByRegexp(m *querylang.Matcher) (*querylang.Matcher, error) {

	for _, cnd := range m.Conditions {
		switch val := cnd.Value.(type) {
		case querylang.String:
			if cnd.Operator != condition.Glob {
				continue
			}
			if hasGlobSymbols(val.Value) {
				cnd.Operator = condition.Regex
				cnd.Value = querylang.String{Value: replaseByRegexp(val.Value)}
			} else {
				cnd.Operator = condition.Eq
			}
		}

	}
	return m, nil
}

func hasGlobSymbols(s string) bool {
	return strings.ContainsAny(s, "*?")
}

func replaseByRegexp(s string) string {
	regexpStr := "^" + regexp.QuoteMeta(s) + "$"
	regexpStr = strings.Replace(regexpStr, "\\*", ".*", -1)
	regexpStr = strings.Replace(regexpStr, "\\?", ".", -1)
	return regexpStr
}
