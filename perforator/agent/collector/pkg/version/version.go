package version

import (
	"runtime/debug"
	"strings"
	"sync"

	"github.com/yandex/perforator/library/go/core/buildinfo"
)

// Release returns the package version or source revision, or "unknown" if neither was recorded.
func Release() string {
	return cachedRelease()
}

var cachedRelease = sync.OnceValue(func() string {
	goInfo, _ := debug.ReadBuildInfo()
	return releaseVersion(buildinfo.Info, goInfo)
})

func releaseVersion(info buildinfo.BuildInfo, goInfo *debug.BuildInfo) string {
	if info.CustomVersion != "" {
		return info.CustomVersion
	}
	if info.SVNRevision != "" && info.SVNRevision != "-1" {
		return info.SVNRevision
	}
	// Ya may emit an all-zero commit hash when VCS metadata is unavailable.
	if strings.Trim(info.Hash, "0") != "" {
		return info.Hash
	}
	if goInfo != nil {
		for _, setting := range goInfo.Settings {
			if setting.Key == "vcs.revision" && strings.Trim(setting.Value, "0") != "" {
				return setting.Value
			}
		}
	}
	return "unknown"
}
