package kubelet

import (
	"context"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"testing/synctest"
	"time"

	"github.com/stretchr/testify/require"
	kube "k8s.io/api/core/v1"
	metav1 "k8s.io/apimachinery/pkg/apis/meta/v1"

	"github.com/yandex/perforator/library/go/core/metrics/nop"
	"github.com/yandex/perforator/perforator/agent/collector/pkg/deploysystem"
	"github.com/yandex/perforator/perforator/pkg/xlog"
)

func TestSourceFindsSameNameAcrossNamespaces(t *testing.T) {
	pods := kube.PodList{Items: []kube.Pod{
		{ObjectMeta: metav1.ObjectMeta{UID: "uid-a", Name: "redis-0", Namespace: "prod", Labels: map[string]string{"service": "metadata-service", "app.kubernetes.io/name": "metadata-custom"}}, Status: kube.PodStatus{Phase: kube.PodRunning, QOSClass: kube.PodQOSGuaranteed, ContainerStatuses: []kube.ContainerStatus{{Name: "app", ContainerID: "containerd://container-a"}}}},
		{ObjectMeta: metav1.ObjectMeta{UID: "uid-b", Name: "redis-0", Namespace: "staging"}, Status: kube.PodStatus{Phase: kube.PodRunning, QOSClass: kube.PodQOSGuaranteed}},
	}}
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { assertEncode(t, w, pods) }))
	defer server.Close()
	lister := &PodsLister{logger: xlog.ForTest(t), client: server.Client(), nodeName: "node", nodeURL: server.URL, kubeletSettings: kubeletCgroupSettings{root: []string{"kubepods"}}, topology: "zone"}
	source := &snapshotSource{lister: lister, initialized: true}
	snapshot, err := source.Snapshot(context.Background())
	require.NoError(t, err)
	require.Equal(t, "node", snapshot.Host)
	cache := deploysystem.NewResolver(nop.Registry{})
	require.NoError(t, cache.Publish(snapshot))
	matches, err := cache.FindPodsByName("redis-0")
	require.NoError(t, err)
	require.Len(t, matches, 2)
	for i, pod := range matches {
		id := string(pods.Items[i].UID)
		require.Equal(t, pods.Items[i].Namespace, pod.Metadata["namespace"])
		require.Equal(t, "zone", pod.Metadata["cluster"])
		require.Contains(t, string(pod.CgroupPath), id)
		require.Equal(t, "/"+string(pod.CgroupPath), pod.Metadata["cgroup"])
		if id == "uid-a" {
			require.Equal(t, "redis-0", pod.Metadata["pod"])
			require.Equal(t, "redis-0", pod.Metadata["service"])
			require.Equal(t, "prod", pod.Metadata["namespace"])
			require.Equal(t, "metadata-custom", pod.Metadata["pod_app_kubernetes_io_name"])
			require.Equal(t, "metadata-service", pod.Metadata["pod_service"])
		}
	}
	require.Equal(t, []deploysystem.Container{{Name: "app", CgroupBaseName: "container-a"}}, snapshot.Pods[0].Containers)
	matches, err = cache.FindPodsByName("uid-a")
	require.NoError(t, err)
	require.Empty(t, matches)
	ctx, cancel := context.WithCancel(context.Background())
	cancel()
	failed, err := source.Snapshot(ctx)
	require.Error(t, err)
	require.True(t, failed.ObservedAt.IsZero())
}

func TestSourceRejectsHTTPFailure(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		http.Error(w, "kubelet is shutting down", http.StatusServiceUnavailable)
	}))
	defer server.Close()
	source := &snapshotSource{initialized: true, lister: &PodsLister{client: server.Client(), nodeURL: server.URL + "/pods"}}
	snapshot, err := source.Snapshot(context.Background())
	require.ErrorContains(t, err, "GET /pods: HTTP 503: kubelet is shutting down")
	require.True(t, snapshot.ObservedAt.IsZero())
}

func TestListerDefersNetworkUntilInit(t *testing.T) {
	t.Setenv(nodeEnv, "test-node")
	t.Setenv(nodeIP, "127.0.0.1")
	lister, err := NewPodsLister(xlog.ForTest(t), "zone", KubeletSettingsOverrides{}, "/unused")
	require.NoError(t, err)
	// Replace the production transport before Init; no credentials or live API are used.
	server := httptest.NewTLSServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusServiceUnavailable)
		assertEncode(t, w, map[string]string{})
	}))
	defer server.Close()
	lister.client = server.Client()
	lister.apiServerHost = strings.TrimPrefix(server.URL, "https://")
	require.ErrorContains(t, lister.Init(context.Background()), "503")
	ctx, cancel := context.WithCancel(context.Background())
	cancel()
	require.ErrorIs(t, lister.Init(ctx), context.Canceled)
}

func TestSourceRetriesInitializationInsideSnapshot(t *testing.T) {
	topologyRequests := 0
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/pods":
			assertEncode(t, w, kube.PodList{})
		case "/configz":
			assertEncode(t, w, kubeletConfigWrapper{Config: kubeletConfig{CgroupDriver: "cgroupfs", CgroupRoot: "/kubepods"}})
		}
	}))
	defer server.Close()
	apiServer := httptest.NewTLSServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		topologyRequests++
		if topologyRequests == 1 {
			w.WriteHeader(http.StatusServiceUnavailable)
			return
		}
		assertEncode(t, w, kube.Node{})
	}))
	defer apiServer.Close()
	source := &snapshotSource{lister: &PodsLister{
		logger: xlog.ForTest(t), client: apiServer.Client(), nodeURL: server.URL + "/pods",
		apiServerHost:            strings.TrimPrefix(apiServer.URL, "https://"),
		kubeletSettingsOverrides: KubeletSettingsOverrides{CgroupDriver: "cgroupfs", CgroupRoot: []string{"kubepods"}, CgroupsQOSMode: "none"},
	}}
	_, err := source.Snapshot(context.Background())
	require.ErrorContains(t, err, "503")
	for range 2 {
		snapshot, err := source.Snapshot(context.Background())
		require.NoError(t, err)
		require.Empty(t, snapshot.Pods)
	}
	require.Equal(t, 2, topologyRequests)
}

type roundTripFunc func(*http.Request) (*http.Response, error)

func (f roundTripFunc) RoundTrip(r *http.Request) (*http.Response, error) { return f(r) }

func TestSnapshotDeadline(t *testing.T) {
	t.Setenv(nodeIP, "127.0.0.1")
	for _, tc := range []struct {
		name                string
		parentTimeout, want time.Duration
	}{
		{"source timeout", 2 * time.Minute, time.Minute},
		{"shorter caller deadline", time.Second, time.Second},
	} {
		t.Run(tc.name, func(t *testing.T) {
			synctest.Test(t, func(t *testing.T) {
				start := time.Now()
				client := &http.Client{Transport: roundTripFunc(func(req *http.Request) (*http.Response, error) {
					if req.URL.Path == "/configz" {
						<-req.Context().Done()
						return nil, req.Context().Err()
					}
					return &http.Response{StatusCode: http.StatusOK, Body: io.NopCloser(strings.NewReader("{}"))}, nil
				})}
				source := &snapshotSource{lister: &PodsLister{client: client, apiServerHost: "node"}}
				ctx, cancel := context.WithTimeout(t.Context(), tc.parentTimeout)
				defer cancel()
				_, err := source.Snapshot(ctx)
				require.ErrorIs(t, err, context.DeadlineExceeded)
				require.Equal(t, tc.want, time.Since(start))
			})
		})
	}
}
