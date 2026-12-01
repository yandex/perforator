package version

import (
	"runtime/debug"
	"testing"

	"github.com/yandex/perforator/library/go/core/buildinfo"
)

func TestReleaseVersion(t *testing.T) {
	git := &debug.BuildInfo{Settings: []debug.BuildSetting{{Key: "vcs", Value: "git"}, {Key: "vcs.revision", Value: "def456"}}}
	const zeroHash = "0000000000000000000000000000000000000000"

	for _, tc := range []struct {
		name   string
		ya     buildinfo.BuildInfo
		goInfo *debug.BuildInfo
		want   string
	}{
		{"package", buildinfo.BuildInfo{CustomVersion: "116.4", SVNRevision: "123", Hash: "abc123"}, git, "116.4"},
		{"revision", buildinfo.BuildInfo{SVNRevision: "123", Hash: "abc123"}, git, "123"},
		{"Ya Git build", buildinfo.BuildInfo{SVNRevision: "-1", Hash: "abc123"}, git, "abc123"},
		{"Go Git build", buildinfo.BuildInfo{}, git, "def456"},
		{"placeholder hash", buildinfo.BuildInfo{SVNRevision: "-1", Hash: zeroHash}, git, "def456"},
		{"no VCS information", buildinfo.BuildInfo{SVNRevision: "-1", Hash: zeroHash}, &debug.BuildInfo{}, "unknown"},
		{"no build information", buildinfo.BuildInfo{}, nil, "unknown"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			if got := releaseVersion(tc.ya, tc.goInfo); got != tc.want {
				t.Errorf("releaseVersion() = %q, want %q", got, tc.want)
			}
		})
	}
}
