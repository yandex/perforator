package kubelet

import (
	_ "embed"
	"encoding/json"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
	v1 "k8s.io/api/core/v1"
	metav1 "k8s.io/apimachinery/pkg/apis/meta/v1"
	"k8s.io/apimachinery/pkg/types"

	"github.com/yandex/perforator/perforator/pkg/xlog"
)

//go:embed kubelet-configz-response.json
var kubelerConfigzResponse string

func TestGetOwner(t *testing.T) {
	yes, no := true, false
	controller := metav1.OwnerReference{Kind: "StatefulSet", Name: "payments", Controller: &yes}
	other := metav1.OwnerReference{Name: "other", Controller: &no}
	unmarked := metav1.OwnerReference{Name: "unmarked"}

	for _, tt := range []struct {
		name   string
		owners []metav1.OwnerReference
		want   string
	}{
		{"single controller", []metav1.OwnerReference{controller}, "payments"},
		{"no owners", nil, "payments-0"},
		{"controller after non-controller", []metav1.OwnerReference{other, controller}, "payments"},
		{"controller after unmarked owner", []metav1.OwnerReference{unmarked, controller}, "payments"},
		{"no controller", []metav1.OwnerReference{unmarked, other}, "payments-0"},
	} {
		t.Run(tt.name, func(t *testing.T) {
			pod := &v1.Pod{ObjectMeta: metav1.ObjectMeta{Name: "payments-0", OwnerReferences: tt.owners}}
			got, err := getOwner(t.Context(), xlog.ForTest(t), pod)
			require.NoError(t, err)
			require.Equal(t, tt.want, got)
		})
	}
}

func TestParse(t *testing.T) {
	var conf kubeletConfigWrapper
	err := json.Unmarshal([]byte(kubelerConfigzResponse), &conf)
	assert.NoError(t, err)
	assert.Equal(t, "cgroupfs", conf.Config.CgroupDriver)
	assert.Equal(t, "/", conf.Config.CgroupRoot)
}

func TestBuildCgroup(t *testing.T) {
	tests := []struct {
		name            string
		cgroupRoot      []string
		qosMode         cgroupsQOSMode
		uid             types.UID
		qosClass        v1.PodQOSClass
		systemDRewrites bool
		expected        string
	}{
		{
			name:            "simple-cgroupfs",
			cgroupRoot:      []string{"kubepods"},
			uid:             "foo",
			qosClass:        v1.PodQOSBestEffort,
			systemDRewrites: false,
			expected:        "/kubepods/besteffort/podfoo",
		},
		{
			name:       "absolute-cgroupfs-root",
			cgroupRoot: []string{"/kubepods"},
			uid:        "foo",
			qosClass:   v1.PodQOSBestEffort,
			expected:   "/kubepods/besteffort/podfoo",
		},
		{
			name:       "cgroupsPerQOSDisabled",
			cgroupRoot: []string{"kubepods"},
			uid:        "bar",
			qosMode:    cgroupsQOSModeNone,
			qosClass:   v1.PodQOSBurstable,
			expected:   "/kubepods/podbar",
		},
		{
			name:            "simple-systemd",
			cgroupRoot:      []string{"kubepods"},
			uid:             "foo",
			qosClass:        v1.PodQOSBestEffort,
			systemDRewrites: true,
			expected:        "/kubepods.slice/kubepods-besteffort.slice/kubepods-besteffort-podfoo.slice",
		},
		{
			name:            "kind",
			cgroupRoot:      []string{"kubelet", "kubepods"},
			uid:             "c9b109d4_2626_4f72_9301_3bfe505113e6",
			qosClass:        v1.PodQOSBestEffort,
			systemDRewrites: true,
			expected:        "/kubelet.slice/kubelet-kubepods.slice/kubelet-kubepods-besteffort.slice/kubelet-kubepods-besteffort-podc9b109d4_2626_4f72_9301_3bfe505113e6.slice",
		},
		{
			name:       "guaranteed",
			cgroupRoot: []string{"kubepods"},
			uid:        "bar",
			qosClass:   v1.PodQOSGuaranteed,
			expected:   "/kubepods/podbar",
		},
	}
	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			settings := kubeletCgroupSettings{
				root:    tc.cgroupRoot,
				systemd: tc.systemDRewrites,
				qosMode: tc.qosMode,
			}
			s, err := buildCgroup(&settings, podInfo{
				UID:      tc.uid,
				QOSClass: tc.qosClass,
			})
			require.NoError(t, err)
			assert.Equal(t, tc.expected, s)
		})
	}
}
