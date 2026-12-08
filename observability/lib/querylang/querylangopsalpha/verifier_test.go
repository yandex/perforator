package querylangopsalpha_test

import (
	"testing"
	"time"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"github.com/yandex/perforator/observability/lib/querylang"
	parserv2 "github.com/yandex/perforator/observability/lib/querylang/parser/v2"
	"github.com/yandex/perforator/observability/lib/querylang/querylangopsalpha"
)

func TestVerifierEmptySelector(t *testing.T) {
	parser := parserv2.NewParser()
	selector, err := parser.ParseSelector(`{}`)
	require.NoError(t, err)
	verifier, err := querylangopsalpha.NewVerifier(selector, nil)
	require.NoError(t, err)

	getter1 := func(key string) (string, bool) {
		return "one", true
	}
	getter2 := func(key string) (string, bool) {
		return "two", true
	}

	assert.True(t, verifier.Verify(getter1))
	assert.True(t, verifier.Verify(getter2))
}

func TestVerifierWithArrays(t *testing.T) {
	scalars := map[string]string{
		"meta.tags": `["Api","slow","Api"]`, "meta.ids": "[80,200]", "meta.empty": "[]",
		"meta.json": "[101,202]", "meta.scalar": "Api", "service": "backend",
	}
	arrays := map[string][]string{
		"meta.tags": {"Api", "slow", "Api"}, "meta.ids": {"80", "200"}, "meta.empty": {},
		"meta.mixed": {"invalid", "2.5"}, "meta.invalid": {"invalid"},
		"meta.literal": {"a|b", "*", "-"},
	}
	getString := func(key string) (string, bool) { v, ok := scalars[key]; return v, ok }
	getArray := func(key string) ([]string, bool) { v, ok := arrays[key]; return v, ok }
	for _, tc := range []struct {
		selector string
		want     bool
	}{
		{`{meta.tags="Api",meta.tags="slow",service="backend"}`, true},
		{`{meta.tags="api"}`, false},
		{`{meta.tags="fast|sl?w",meta.tags=*"PI"}`, true},
		{`{meta.tags!="Api|fast"}`, false},
		{`{meta.tags!="fast",meta.tags!=*"down"}`, true},
		{`{meta.tags!=*"LOW"}`, false},
		{`{meta.tags=~"^Api$",meta.ids=200}`, true},
		{`{meta.tags!~"^Api$"}`, false},
		{`{meta.tags!~"^other$"}`, true},
		{`{meta.tags=~"Api.*slow"}`, false},
		{`{meta.ids>150,meta.ids<100,meta.ids>=200,meta.ids<=80}`, true},
		{`{meta.ids!=80}`, false},
		{`{meta.mixed>2.4}`, true},
		{`{meta.invalid<=100}`, false},
		{`{meta.empty="*",meta.empty!="-",meta.empty!="x|y"}`, true},
		{`{meta.empty=~".*"}`, false},
		{`{meta.empty=-}`, false},
		{`{meta.missing="*"}`, false},
		{`{meta.missing="-",meta.missing!="x"}`, true},
		{`{meta.tags=="Api"}`, true},
		{`{meta.tags!=="Api"}`, false},
		{`{meta.tags!=="absent"}`, true},
		{`{meta.tags=="Api|slow"}`, false},
		{`{meta.tags=="*"}`, false},
		{`{meta.literal=="a|b",meta.literal=="*",meta.literal=="-"}`, true},
		{`{meta.empty=="-"}`, false},
		{`{meta.empty!=="-"}`, true},
		{`{meta.missing=="-"}`, false},
		{`{meta.missing!=="-"}`, true},
		{`{meta.ids=="[80,200]"}`, false},
		{`{meta.ids==80}`, true},
		{`{meta.ids!==80}`, false},
		{`{meta.ids!==81}`, true},
		{`{meta.json=="[101,202]",meta.scalar=="Api"}`, true},
		{`{meta.json="101"}`, false},
		{`{meta.scalar!=="Api"}`, false},
	} {
		t.Run(tc.selector, func(t *testing.T) {
			selector, err := parserv2.NewParser().ParseSelector(tc.selector)
			require.NoError(t, err)
			v, err := querylangopsalpha.NewVerifier(selector.Clone(), nil)
			require.NoError(t, err)
			require.Equal(t, tc.want, v.VerifyWithArrays(getString, getArray))
		})
	}

	// Export and drop rules use the scalar getter even when the record has a native array.
	s, err := parserv2.NewParser().ParseSelector(`{meta.ids=="[80,200]"}`)
	require.NoError(t, err)
	v, err := querylangopsalpha.NewVerifier(s, nil)
	require.NoError(t, err)
	require.True(t, v.Verify(getString))
	require.False(t, v.VerifyWithArrays(getString, getArray))
}

// A custom checker can implement different semantics for the same field.
// It must still see the serialized scalar, even when an array getter is supplied.
func TestCustomCheckerUsesScalarView(t *testing.T) {
	s, err := parserv2.NewParser().ParseSelector(`{meta.ids="ignored"}`)
	require.NoError(t, err)
	v, err := querylangopsalpha.NewVerifier(s, map[string]querylangopsalpha.CheckBuilder{
		"meta.ids": func(_ []*querylang.Condition) ([]querylangopsalpha.Checker, error) {
			return []querylangopsalpha.Checker{func(value string, exists bool) bool {
				return exists && value == "[80,200]"
			}}, nil
		},
	})
	require.NoError(t, err)
	require.True(t, v.VerifyWithArrays(
		func(string) (string, bool) { return "[80,200]", true },
		func(string) ([]string, bool) { t.Fatal("array getter called for custom checker"); return nil, false },
	))
}

func TestVerifierBasic(t *testing.T) {
	parser := parserv2.NewParser()
	selector, err := parser.ParseSelector(`{project = "x1|x2", service != "y1|y2"}`)
	require.NoError(t, err)
	verifier, err := querylangopsalpha.NewVerifier(selector, nil)
	if err != nil {
		t.FailNow()
	}

	currentProject := ""
	currentService := ""
	getter := func(key string) (string, bool) {
		switch key {
		case "project":
			return currentProject, true
		case "service":
			return currentService, true
		}
		return "", false
	}

	t.Run("true_true", func(t *testing.T) {
		currentProject = "x2"
		currentService = "whatever"
		assert.True(t, verifier.Verify(getter))
	})
	t.Run("false_true", func(t *testing.T) {
		currentProject = "unknown"
		currentService = "whatever"
		assert.False(t, verifier.Verify(getter))
	})
	t.Run("true_false", func(t *testing.T) {
		currentProject = "x1"
		currentService = "y1"
		assert.False(t, verifier.Verify(getter))
	})
	t.Run("false_false", func(t *testing.T) {
		currentProject = "unknown"
		currentService = "y1"
		assert.False(t, verifier.Verify(getter))
	})
}

func TestVerifier(t *testing.T) {
	getter := func(field string) (string, bool) {
		switch field {
		case "project":
			return "logging", true
		case "service":
			return "query", true
		case "cluster":
			return "production", true
		case "message":
			return "heh", true
		case "trace.id":
			return "45fe92c1d", true
		case "span.id":
			return "2ba1c123d", true
		case "host", "hostname":
			return "klg23.yandex.cloud", true
		case "meta.string":
			return "zxc", true
		case "meta.int":
			return "120393102391203921039123029130219312039102931203912039120", true
		case "meta.float":
			return "1.5", true
		case "label_string":
			return "abc", true
		case "label_int":
			return "15301103021302103012301320201301230123012301212313232130", true
		case "label_float":
			return "42.5", true
		case "label_multiline":
			return "something\nLEAK\nsomething", true
		case "label_float_1":
			return "1.0", true
		case "label_int_1":
			return "1", true
		default:
			return "", false
		}
	}

	testCases := []struct {
		name  string
		query string
		pass  bool
	}{
		{name: "project_equal", query: `{project="logging"}`, pass: true},
		{name: "project_not_equal", query: `{project!="solomon"}`, pass: true},
		{name: "project_exists", query: `{project="*"}`, pass: true},
		{name: "project_not_exists_1", query: `{project="-"}`, pass: false},
		{name: "project_not_exists_2", query: `{project=-}`, pass: false},
		{name: "project_isubstring", query: `{project=*"GG"}`, pass: true},
		{name: "project_!isubstring", query: `{project!=*"*"}`, pass: false},
		{name: "project_regex", query: `{project=~"^lo.*ing$"}`, pass: true},
		{name: "project_not_regex", query: `{project!~"^.*$"}`, pass: false},
		{name: "project_exact", query: `{project=="logging"}`, pass: true},
		{name: "project_not_exact", query: `{project!=="log"}`, pass: true},
		{name: "multiple_projects_present", query: `{project="logging|solomon|ydb"}`, pass: true},
		{name: "multiple_projects_absent", query: `{project!="solomon|ydb"}`, pass: true},
		{name: "multiple_projects_complex_present", query: `{project="*ogg*|solomon|-"}`, pass: true},
		{name: "multiple_projects_complex_absent", query: `{project!="*GGG*|solomon|-"}`, pass: true},

		{name: "host_equal", query: `{host="klg23.yandex.cloud"}`, pass: true},
		{name: "hostname_equal", query: `{hostname="klg23.yandex.cloud"}`, pass: true},

		{name: "meta_glob", query: `{meta.string="*x*"}`, pass: true},
		{name: "meta_int_equal", query: `{meta.int=120393102391203921039123029130219312039102931203912039120}`, pass: true},
		{name: "meta_int_gt", query: `{meta.int > 10000}`, pass: true},
		{name: "meta_int_lt", query: `{meta.int < 9999999999999999999999999999999999999999999999999999999999999}`, pass: true},
		{name: "meta_int_gte", query: `{meta.int >= 10000}`, pass: true},
		{name: "meta_int_lte", query: `{meta.int <= 9999999999999999999999999999999999999999999999999999999999999}`, pass: true},

		{name: "label_float_gt", query: `{label_float > 40.0}`, pass: true},
		{name: "label_float_lt", query: `{label_float < 50.0}`, pass: true},
		{name: "label_float_gte", query: `{label_float >= 40.0}`, pass: true},
		{name: "label_float_lte", query: `{label_float <= 50.0}`, pass: true},
		{name: "label_float_eq", query: `{label_float = 42.5}`, pass: true},
		{name: "label_float_not_eq_1", query: `{label_float != 42.5}`, pass: false},
		{name: "label_float_not_eq_2", query: `{label_float != 43.5}`, pass: true},

		{name: "label_int_eq_1", query: `{label_int_1 = 1}`, pass: true},
		{name: "label_int_eq_2", query: `{label_int_1 = 1.0}`, pass: true},
		{name: "label_int_not_eq_1", query: `{label_int_1 != 1}`, pass: false},
		{name: "label_int_not_eq_2", query: `{label_int_1 != 1.0}`, pass: false},
		{name: "label_int_not_eq_3", query: `{label_int_1 != 1.1}`, pass: true},
		{name: "label_int_not_eq_4", query: `{label_int_1 != 2}`, pass: true},

		{name: "label_float_gt_int", query: `{label_float > 40}`, pass: true},
		{name: "label_float_gt_int", query: `{label_float >= 42}`, pass: true},
		{name: "label_float_gt_int", query: `{label_float > 43}`, pass: false},
		{name: "label_float_lt_int", query: `{label_float < 9999999999999999999999999999999999999999999999999999999999999}`, pass: true},
		{name: "label_float_gte_int", query: `{label_float >= 40}`, pass: true},
		{name: "label_float_lte_int", query: `{label_float <= 9999999999999999999999999999999999999999999999999999999999999}`, pass: true},
		{name: "label_float_eq_int", query: `{label_float_1 = 1}`, pass: true},
		{name: "label_float_not_eq_int_1", query: `{label_float_1 != 1}`, pass: false},
		{name: "label_float_not_eq_int_2", query: `{label_float_1 != 2}`, pass: true},

		{name: "label_string_not_eq_int", query: `{label_string != 1}`, pass: true},
		{name: "label_string_not_eq_float", query: `{label_string != 1.0}`, pass: true},

		{name: "trace_id_equal", query: `{trace.id="45fe92c1d|3162728|12363218"}`, pass: true},
		{name: "trace_id_not_equal", query: `{trace.id!="f3b21b1b1b|bcda331398|68ac68bdee"}`, pass: true},
		{name: "trace_id_exist", query: `{trace.id="*"}`, pass: true},
		{name: "trace_id_empty_string", query: `{trace.id=""}`, pass: false},
		{name: "trace_id_not_exist", query: `{trace.id=-}`, pass: false},

		{name: "not_exists_field", query: `{nonexistent = "*"}`, pass: false},
		{name: "multiline", query: `{label_multiline = "*LEAK*"}`, pass: true},
		{name: "multiple_messages", query: `{message =* "h", message =* "eh"}`, pass: true},
	}

	for _, tc := range testCases {
		t.Run(tc.name, func(t *testing.T) {
			parser := parserv2.NewParser()
			sel, err := parser.ParseSelector(tc.query)
			assert.NoError(t, err)
			verifier, err := querylangopsalpha.NewVerifier(sel, nil)
			if err != nil {
				t.FailNow()
			}
			res := verifier.Verify(getter)
			assert.Equal(t, tc.pass, res)
		})
	}
}

func TestVerifierDuration(t *testing.T) {
	minute := time.Minute
	belowMinute := (minute - time.Nanosecond).String()
	aboveMinute := (minute + time.Nanosecond).String()

	testCases := []struct {
		name     string
		query    string
		value    string
		exists   bool
		expected bool
	}{
		{name: "lt", query: `{span.duration < 60s}`, value: belowMinute, exists: true, expected: true},
		{name: "lt_equal", query: `{span.duration < 60s}`, value: minute.String(), exists: true, expected: false},
		{name: "lte_equal", query: `{span.duration <= 60s}`, value: minute.String(), exists: true, expected: true},
		{name: "lte_above", query: `{span.duration <= 60s}`, value: aboveMinute, exists: true, expected: false},
		{name: "gt", query: `{span.duration > 60s}`, value: aboveMinute, exists: true, expected: true},
		{name: "gt_equal", query: `{span.duration > 60s}`, value: minute.String(), exists: true, expected: false},
		{name: "gte_equal", query: `{span.duration >= 60s}`, value: minute.String(), exists: true, expected: true},
		{name: "gte_below", query: `{span.duration >= 60s}`, value: belowMinute, exists: true, expected: false},
		{name: "sub_millisecond", query: `{span.duration < 1ms}`, value: (500 * time.Microsecond).String(), exists: true, expected: true},
		{name: "invalid_value", query: `{span.duration < 60s}`, value: "60000000", exists: true, expected: false},
		{name: "missing_value", query: `{span.duration < 60s}`, exists: false, expected: false},
	}

	parser := parserv2.NewParser()
	for _, tc := range testCases {
		t.Run(tc.name, func(t *testing.T) {
			selector, err := parser.ParseSelector(tc.query)
			require.NoError(t, err)
			verifier, err := querylangopsalpha.NewVerifier(selector, nil)
			require.NoError(t, err)

			getter := func(field string) (string, bool) {
				if field == "span.duration" {
					return tc.value, tc.exists
				}
				return "", false
			}
			assert.Equal(t, tc.expected, verifier.Verify(getter))
		})
	}
}

func BenchmarkVerifier(b *testing.B) {
	parser := parserv2.NewParser()
	selector, err := parser.ParseSelector(`{project = "logging", service = "query", xyz = "123|1|2|3|4|5|6|7|8|9"}`)
	require.NoError(b, err)
	getter := func(field string) (string, bool) {
		switch field {
		case "project":
			return "logging", true
		case "service":
			return "query", true
		case "cluster":
			return "production", true
		case "xyz":
			return "something", true
		default:
			return "", false
		}
	}
	verifier, err := querylangopsalpha.NewVerifier(selector, nil)
	if err != nil {
		b.FailNow()
	}
	for i := 0; i < b.N; i++ {
		verifier.Verify(getter)
	}
}

func BenchmarkVerifierLabelFloatLteInt(b *testing.B) {
	parser := parserv2.NewParser()
	selector, err := parser.ParseSelector(`{label_float <= 9999999999999999999999999999999999999999999999999999999999999}`)
	require.NoError(b, err)
	getter := func(field string) (string, bool) {
		switch field {
		case "label_float":
			return "42", true
		default:
			return "", false
		}
	}
	verifier, err := querylangopsalpha.NewVerifier(selector, nil)
	if err != nil {
		b.FailNow()
	}
	b.ResetTimer()
	for i := 0; i < b.N; i++ {
		verifier.Verify(getter)
	}
}
