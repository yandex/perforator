package querylangopsalpha

import (
	"github.com/yandex/perforator/observability/lib/querylang"
	"github.com/yandex/perforator/observability/lib/querylang/condition"
)

type AttributesGetter[TValue any] func(key string) (TValue, bool)

type ConditionChecker[TValue any] func(actual TValue, exists bool, op condition.ConditionType, expected querylang.Value) bool

func Match[TValue any](s *querylang.Selector, ag AttributesGetter[TValue], cc ConditionChecker[TValue]) bool {
matcherLoop:
	for _, m := range s.Matchers {
		value, exists := ag(m.Field)
		for _, c := range m.Conditions {
			ok := cc(value, exists, c.Operator, c.Value)
			if c.Inverse {
				ok = !ok
			}
			if m.Operator == querylang.AND && !ok {
				return false
			}
			if m.Operator == querylang.OR && ok {
				continue matcherLoop
			}
		}
		if m.Operator == querylang.OR {
			// none conditions were satisfied
			return false
		} else {
			// all conditions were satisfied
			continue matcherLoop
		}
	}
	return true
}
