package querylangopsalpha

import (
	"errors"
	"math/big"
	"regexp"
	"strconv"
	"time"

	"github.com/yandex/perforator/observability/lib/querylang"
	"github.com/yandex/perforator/observability/lib/querylang/condition"
)

var (
	ErrIncorrectValueType = errors.New("incorrect value type")
	ErrBadRegexp          = errors.New("bad regexp")
)

type (
	Checker  func(value string, exists bool) bool
	Verifier struct {
		matchers []preparedMatcher
	}
	CheckBuilder func(conds []*querylang.Condition) ([]Checker, error)
)

type preparedMatcher struct {
	field    string
	operator querylang.LogicalOperator
	checks   []Checker
}

func NewVerifier(selector *querylang.Selector, customCheckBuilders map[string]CheckBuilder) (*Verifier, error) {
	var matchers []preparedMatcher
	for i, m := range selector.Matchers {
		matchers = append(matchers, preparedMatcher{
			field:    m.Field,
			operator: m.Operator,
		})
		if cb, ok := customCheckBuilders[m.Field]; ok {
			checks, err := cb(m.Conditions)
			if err != nil {
				return nil, err
			}
			matchers[i].checks = checks
			continue
		}
		for _, c := range m.Conditions {
			switch c.Operator {
			case condition.Exists:
				if _, ok := c.Value.(querylang.Empty); !ok {
					return nil, ErrIncorrectValueType
				}
				matchers[i].checks = append(matchers[i].checks, func(value string, exists bool) bool {
					return inverseIfShould(exists, c.Inverse)
				})
			case condition.Eq:
				switch operand := c.Value.(type) {
				case querylang.String:
					matchers[i].checks = append(matchers[i].checks, func(value string, exists bool) bool {
						return inverseIfShould(exists && value == operand.Value, c.Inverse)
					})
				case querylang.Int:
					operandFloat := new(big.Float).SetInt(operand.Value)

					matchers[i].checks = append(matchers[i].checks, func(value string, exists bool) bool {
						numFloat, _, err := big.ParseFloat(value, 10, 256, big.ToNearestEven)
						if err != nil {
							return inverseIfShould(false, c.Inverse)
						}

						return inverseIfShould(exists && operandFloat.Cmp(numFloat) == 0, c.Inverse)
					})
				case querylang.Float:
					matchers[i].checks = append(matchers[i].checks, func(value string, exists bool) bool {
						// TODO: LOGGING-2047
						floatValue, err := strconv.ParseFloat(value, 64)
						if err != nil {
							return inverseIfShould(false, c.Inverse)
						}
						return inverseIfShould(exists && floatValue == operand.Value, c.Inverse)
					})
				default:
					return nil, ErrIncorrectValueType
				}
			case condition.GT, condition.GTE, condition.LT, condition.LTE:
				switch operand := c.Value.(type) {
				case querylang.Int:
					operandFloat := new(big.Float).SetInt(operand.Value)

					matchers[i].checks = append(matchers[i].checks, func(value string, exists bool) bool {
						numFloat, _, err := big.ParseFloat(value, 10, 256, big.ToNearestEven)
						if err != nil {
							return false
						}

						var logicRes bool
						switch c.Operator {
						case condition.GT:
							logicRes = numFloat.Cmp(operandFloat) == 1
						case condition.GTE:
							logicRes = numFloat.Cmp(operandFloat) >= 0
						case condition.LT:
							logicRes = numFloat.Cmp(operandFloat) == -1
						case condition.LTE:
							logicRes = numFloat.Cmp(operandFloat) <= 0
						}
						return inverseIfShould(exists && logicRes, c.Inverse)
					})
				case querylang.Float:
					matchers[i].checks = append(matchers[i].checks, func(value string, exists bool) bool {
						// TODO: LOGGING-2047
						floatValue, err := strconv.ParseFloat(value, 64)
						if err != nil {
							return false
						}

						var logicRes bool
						switch c.Operator {
						case condition.GT:
							logicRes = floatValue > operand.Value
						case condition.GTE:
							logicRes = floatValue >= operand.Value
						case condition.LT:
							logicRes = floatValue < operand.Value
						case condition.LTE:
							logicRes = floatValue <= operand.Value
						}
						return inverseIfShould(exists && logicRes, c.Inverse)
					})
				case querylang.Duration:
					matchers[i].checks = append(matchers[i].checks, func(value string, exists bool) bool {
						durationValue, err := time.ParseDuration(value)
						if err != nil {
							return false
						}

						var logicRes bool
						switch c.Operator {
						case condition.GT:
							logicRes = durationValue > operand.Value
						case condition.GTE:
							logicRes = durationValue >= operand.Value
						case condition.LT:
							logicRes = durationValue < operand.Value
						case condition.LTE:
							logicRes = durationValue <= operand.Value
						}
						return inverseIfShould(exists && logicRes, c.Inverse)
					})
				default:
					return nil, ErrIncorrectValueType
				}
			case condition.Glob:
				operand, ok := c.Value.(querylang.String)
				if !ok {
					return nil, ErrIncorrectValueType
				}
				regexpString := GlobToRegexp(operand.Value, false)
				re, err := regexp.Compile(regexpString)
				if err != nil {
					return nil, ErrBadRegexp
				}
				matchers[i].checks = append(matchers[i].checks, func(value string, exists bool) bool {
					return inverseIfShould(exists && re.MatchString(value), c.Inverse)
				})
			case condition.Regex:
				operand, ok := c.Value.(querylang.String)
				if !ok {
					return nil, ErrIncorrectValueType
				}
				re, err := regexp.Compile(operand.Value)
				if err != nil {
					return nil, ErrBadRegexp
				}
				matchers[i].checks = append(matchers[i].checks, func(value string, exists bool) bool {
					return inverseIfShould(exists && re.MatchString(value), c.Inverse)
				})
			case condition.ISubstring:
				operand, ok := c.Value.(querylang.String)
				if !ok {
					return nil, ErrIncorrectValueType
				}
				regexpString := GlobToRegexp("*"+operand.Value+"*", true)
				re, err := regexp.Compile(regexpString)
				if err != nil {
					return nil, ErrBadRegexp
				}
				matchers[i].checks = append(matchers[i].checks, func(value string, exists bool) bool {
					return inverseIfShould(exists && re.MatchString(value), c.Inverse)
				})
			default:
				return nil, errors.New("unknown operator")
			}
		}
	}

	v := &Verifier{
		matchers: matchers,
	}
	return v, nil
}

func (v *Verifier) Verify(ag AttributesGetter[string]) bool {
matcherLoop:
	for _, m := range v.matchers {
		attrValue, attrExists := ag(m.field)
		if m.operator == querylang.AND {
			for _, check := range m.checks {
				if !check(attrValue, attrExists) {
					return false
				}
			}
		} else {
			for _, check := range m.checks {
				if check(attrValue, attrExists) {
					continue matcherLoop
				}
			}
			return false
		}
	}
	return true
}

func inverseIfShould(value, inverse bool) bool {
	return value != inverse
}
