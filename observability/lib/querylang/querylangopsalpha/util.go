package querylangopsalpha

import (
	"fmt"
	"regexp"
	"strings"
)

func GlobToRegexp(s string, caseInsensitive bool) string {
	var res strings.Builder
	res.WriteString("^")
	ciModificator := ""
	if caseInsensitive {
		ciModificator = "i" //case insensitive match (ignores case of [a-zA-Z])
	}
	res.WriteString(fmt.Sprintf("(?s%s)", ciModificator)) //s modifier: dot matches newline characters (for multiline support)

	var unescapedPart []rune
	for _, r := range s {
		if r == '?' || r == '*' {
			if len(unescapedPart) > 0 {
				escapedPart := regexp.QuoteMeta(string(unescapedPart))
				res.WriteString(escapedPart)
			}
			if r == '?' {
				res.WriteString(".")
			} else {
				res.WriteString(".*")
			}
			unescapedPart = nil
		} else {
			unescapedPart = append(unescapedPart, r)
		}
	}
	if len(unescapedPart) > 0 {
		escapedPart := regexp.QuoteMeta(string(unescapedPart))
		res.WriteString(escapedPart)
	}

	res.WriteString("$")
	return res.String()
}
