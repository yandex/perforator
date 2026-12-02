package server

import (
	"context"
	"errors"
	"strings"
	"testing"

	"github.com/stretchr/testify/require"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/status"
	"gopkg.in/yaml.v3"

	"github.com/yandex/perforator/library/go/core/metrics/nop"
	"github.com/yandex/perforator/perforator/internal/asynctask"
	"github.com/yandex/perforator/perforator/pkg/xlog"
	"github.com/yandex/perforator/perforator/proto/perforator"
)

func TestUnfinishedTaskLimitStorageConfig(t *testing.T) {
	const config = `storage:
  tasks:
    type: postgres
    unfinished_tasks_per_user_limit: 0
`

	var cfg Config
	decoder := yaml.NewDecoder(strings.NewReader(config))
	decoder.KnownFields(true)
	require.NoError(t, decoder.Decode(&cfg))
	require.NotNil(t, cfg.StorageConfig.TaskStorage)
	require.NotNil(t, cfg.StorageConfig.TaskStorage.UnfinishedTasksPerUserLimit)
	require.Zero(t, *cfg.StorageConfig.TaskStorage.UnfinishedTasksPerUserLimit)
}

type rejectingTaskStorage struct {
	asynctask.TaskService
	err error
}

func (s rejectingTaskStorage) AddTask(context.Context, *perforator.TaskMeta, *perforator.TaskSpec) (asynctask.TaskID, error) {
	return "", s.err
}

func TestDiffProfilesSubtaskAdmissionFailure(t *testing.T) {
	for _, tc := range []struct {
		name        string
		err         error
		code        codes.Code
		isUserError bool
	}{
		{
			name:        "quota",
			err:         &asynctask.UnfinishedTaskLimitError{Author: "alice", Unfinished: 500, Limit: 500},
			code:        codes.ResourceExhausted,
			isUserError: true,
		},
		{
			name: "internal",
			err:  errors.New("failed to insert task"),
			code: codes.Internal,
		},
	} {
		t.Run(tc.name, func(t *testing.T) {
			ctx := context.Background()
			s := &PerforatorServer{
				c:     &Config{},
				l:     xlog.ForTest(t),
				tasks: rejectingTaskStorage{err: tc.err},
				metrics: &perforatorServerMetrics{
					diffProfilesRequests: requestsMetrics{fails: nop.Counter{}, successes: nop.Counter{}},
				},
			}
			req := &perforator.DiffProfilesRequest{}
			_, err := s.DiffProfiles(ctx, req)
			require.Error(t, err)
			require.Equal(t, tc.code, status.Code(err))
			require.Contains(t, status.Convert(err).Message(), tc.err.Error())

			_, err = s.runTaskImpl(ctx, &perforator.TaskSpec{
				Kind: &perforator.TaskSpec_DiffProfiles{DiffProfiles: req},
			}, func() {})
			require.Error(t, err)
			require.Equal(t, tc.isUserError, isUserError(err))
		})
	}
}
