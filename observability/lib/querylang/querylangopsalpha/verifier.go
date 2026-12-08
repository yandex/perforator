package querylangopsalpha

import (
	"errors"
	"math/big"
	"regexp"
	"slices"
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

type fieldValue struct {
	scalar   string
	elements []string
	exists   bool
	isArray  bool
}

type fieldCheck func(fieldValue) bool

type preparedMatcher struct {
	field    string
	operator querylang.LogicalOperator
	checks   []fieldCheck
	custom   bool // Custom CheckBuilders operate on the original scalar view.
}

func NewVerifier(selector *querylang.Selector, customCheckBuilders map[string]CheckBuilder) (*Verifier, error) {
	v := &Verifier{}
	for _, m := range selector.Matchers {
		pm := preparedMatcher{field: m.Field, operator: m.Operator}
		if build, ok := customCheckBuilders[m.Field]; ok {
			checks, err := build(m.Conditions)
			if err != nil {
				return nil, err
			}
			pm.custom = true
			for _, check := range checks {
				pm.checks = append(pm.checks, func(v fieldValue) bool { return check(v.scalar, v.exists) })
			}
		} else {
			for _, c := range m.Conditions {
				check, err := newFieldCheck(c)
				if err != nil {
					return nil, err
				}
				pm.checks = append(pm.checks, check)
			}
		}
		v.matchers = append(v.matchers, pm)
	}
	return v, nil
}

func newFieldCheck(c *querylang.Condition) (fieldCheck, error) {
	check, err := newScalarCheck(c)
	if err != nil {
		return nil, err
	}
	switch {
	case c.Operator == condition.Exists:
		return func(v fieldValue) bool { return check("", v.exists) }, nil
	case c.Inverse:
		// The scalar check includes the negation. Every element must pass it.
		return func(v fieldValue) bool {
			if !v.isArray {
				return check(v.scalar, v.exists)
			}
			for _, element := range v.elements {
				if !check(element, true) {
					return false
				}
			}
			return true
		}, nil
	default:
		return func(v fieldValue) bool {
			if !v.isArray {
				return check(v.scalar, v.exists)
			}
			return slices.ContainsFunc(v.elements, func(element string) bool { return check(element, true) })
		}, nil
	}
}

func newScalarCheck(c *querylang.Condition) (Checker, error) {
	op, inverse := c.Operator, c.Inverse
	switch op {
	case condition.Exists:
		if _, ok := c.Value.(querylang.Empty); !ok {
			return nil, ErrIncorrectValueType
		}
		return func(value string, exists bool) bool {
			return inverseIfShould(exists, inverse)
		}, nil
	case condition.Eq:
		switch operand := c.Value.(type) {
		case querylang.String:
			return func(value string, exists bool) bool {
				return inverseIfShould(exists && value == operand.Value, inverse)
			}, nil
		case querylang.Int:
			operandFloat := new(big.Float).SetInt(operand.Value)

			return func(value string, exists bool) bool {
				numFloat, _, err := big.ParseFloat(value, 10, 256, big.ToNearestEven)
				if err != nil {
					return inverseIfShould(false, inverse)
				}

				return inverseIfShould(exists && operandFloat.Cmp(numFloat) == 0, inverse)
			}, nil
		case querylang.Float:
			return func(value string, exists bool) bool {
				// TODO: LOGGING-2047
				floatValue, err := strconv.ParseFloat(value, 64)
				if err != nil {
					return inverseIfShould(false, inverse)
				}
				return inverseIfShould(exists && floatValue == operand.Value, inverse)
			}, nil
		default:
			return nil, ErrIncorrectValueType
		}
	case condition.GT, condition.GTE, condition.LT, condition.LTE:
		switch operand := c.Value.(type) {
		case querylang.Int:
			operandFloat := new(big.Float).SetInt(operand.Value)

			return func(value string, exists bool) bool {
				numFloat, _, err := big.ParseFloat(value, 10, 256, big.ToNearestEven)
				if err != nil {
					return false
				}

				var logicRes bool
				switch op {
				case condition.GT:
					logicRes = numFloat.Cmp(operandFloat) == 1
				case condition.GTE:
					logicRes = numFloat.Cmp(operandFloat) >= 0
				case condition.LT:
					logicRes = numFloat.Cmp(operandFloat) == -1
				case condition.LTE:
					logicRes = numFloat.Cmp(operandFloat) <= 0
				}
				return inverseIfShould(exists && logicRes, inverse)
			}, nil
		case querylang.Float:
			return func(value string, exists bool) bool {
				// TODO: LOGGING-2047
				floatValue, err := strconv.ParseFloat(value, 64)
				if err != nil {
					return false
				}

				var logicRes bool
				switch op {
				case condition.GT:
					logicRes = floatValue > operand.Value
				case condition.GTE:
					logicRes = floatValue >= operand.Value
				case condition.LT:
					logicRes = floatValue < operand.Value
				case condition.LTE:
					logicRes = floatValue <= operand.Value
				}
				return inverseIfShould(exists && logicRes, inverse)
			}, nil
		case querylang.Duration:
			return func(value string, exists bool) bool {
				durationValue, err := time.ParseDuration(value)
				if err != nil {
					return false
				}

				var logicRes bool
				switch op {
				case condition.GT:
					logicRes = durationValue > operand.Value
				case condition.GTE:
					logicRes = durationValue >= operand.Value
				case condition.LT:
					logicRes = durationValue < operand.Value
				case condition.LTE:
					logicRes = durationValue <= operand.Value
				}
				return inverseIfShould(exists && logicRes, inverse)
			}, nil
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
		return func(value string, exists bool) bool {
			return inverseIfShould(exists && re.MatchString(value), inverse)
		}, nil
	case condition.Regex:
		operand, ok := c.Value.(querylang.String)
		if !ok {
			return nil, ErrIncorrectValueType
		}
		re, err := regexp.Compile(operand.Value)
		if err != nil {
			return nil, ErrBadRegexp
		}
		return func(value string, exists bool) bool {
			return inverseIfShould(exists && re.MatchString(value), inverse)
		}, nil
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
		return func(value string, exists bool) bool {
			return inverseIfShould(exists && re.MatchString(value), inverse)
		}, nil
	default:
		return nil, errors.New("unknown operator")
	}
}

func (v *Verifier) Verify(getString AttributesGetter[string]) bool {
	return v.VerifyWithArrays(getString, nil)
}

// VerifyWithArrays checks a selector once per record. A present native array,
// including an empty one, takes precedence over its serialized scalar view.
func (v *Verifier) VerifyWithArrays(getString AttributesGetter[string], getArray AttributesGetter[[]string]) bool {
matcherLoop:
	for _, m := range v.matchers {
		value := m.readField(getString, getArray)
		for _, check := range m.checks {
			matched := check(value)
			if matched && m.operator == querylang.OR {
				continue matcherLoop
			}
			if !matched && m.operator == querylang.AND {
				return false
			}
		}
		if m.operator == querylang.OR {
			return false
		}
	}
	return true
}

func (m *preparedMatcher) readField(getString AttributesGetter[string], getArray AttributesGetter[[]string]) fieldValue {
	if getArray != nil && !m.custom {
		if elements, ok := getArray(m.field); ok {
			return fieldValue{elements: elements, exists: true, isArray: true}
		}
	}
	value, ok := getString(m.field)
	return fieldValue{scalar: value, exists: ok}
}

func inverseIfShould(value, inverse bool) bool {
	return value != inverse
}
