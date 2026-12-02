package server

import (
	"context"
	"errors"
	"fmt"
	"sync"
	"time"

	"go.opentelemetry.io/otel"
	otelcodes "go.opentelemetry.io/otel/codes"
	"go.opentelemetry.io/otel/propagation"
	"golang.org/x/sync/errgroup"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/status"

	"github.com/yandex/perforator/library/go/core/log"
	"github.com/yandex/perforator/perforator/internal/asynctask"
	"github.com/yandex/perforator/perforator/internal/symbolizer/auth"
	"github.com/yandex/perforator/perforator/pkg/profile/merge"
	"github.com/yandex/perforator/perforator/pkg/xlog"
	"github.com/yandex/perforator/perforator/proto/perforator"
)

// GetTask implements perforator.TaskServiceServer.
func (s *PerforatorServer) GetTask(
	ctx context.Context,
	req *perforator.GetTaskRequest,
) (*perforator.GetTaskResponse, error) {
	task, err := s.tasks.GetTask(ctx, asynctask.TaskID(req.GetTaskID()))
	if err != nil {
		return nil, status.Errorf(codes.Internal, "failed to get task: %v", err)
	}

	return &perforator.GetTaskResponse{
		Spec:   task.Spec,
		Status: task.Status,
		Result: task.Result,
	}, nil
}

// StartTask implements perforator.TaskServiceServer.
func (s *PerforatorServer) StartTask(
	ctx context.Context,
	req *perforator.StartTaskRequest,
) (*perforator.StartTaskResponse, error) {
	spec := req.GetSpec()
	spec.TraceBaggage = &perforator.TraceBaggage{
		Baggage: make(map[string]string),
	}
	otel.GetTextMapPropagator().Inject(ctx, propagation.MapCarrier(spec.TraceBaggage.Baggage))

	meta := &perforator.TaskMeta{}
	if user := auth.UserFromContext(ctx); user != nil {
		meta.Author = user.Login
	}
	if key := req.GetIdempotencyKey(); key != "" {
		meta.IdempotencyKey = key
	}
	if annotation := req.GetAnnotation(); annotation != "" {
		meta.Annotation = annotation
	}
	meta.Pool = s.c.Tasks.Pool

	id, err := s.tasks.AddTask(ctx, meta, req.GetSpec())
	if err != nil {
		var limitErr *asynctask.UnfinishedTaskLimitError
		if errors.As(err, &limitErr) {
			return nil, status.Error(codes.ResourceExhausted, limitErr.Error())
		}
		return nil, status.Errorf(codes.Internal, "failed to add task: %v", err)
	}

	return &perforator.StartTaskResponse{TaskID: string(id)}, nil
}

// ListTasks implements perforator.TaskServiceServer.
func (s *PerforatorServer) ListTasks(ctx context.Context, req *perforator.ListTasksRequest) (*perforator.ListTasksResponse, error) {
	query := req.GetQuery()
	pagination := req.GetPagination()

	var offset uint64

	if pagination != nil {
		offset = pagination.Offset
	}

	var limit uint64

	if pagination != nil && pagination.Limit != 0 {
		limit = pagination.Limit
	} else {
		limit = 100
	}

	filter := &asynctask.TaskFilter{
		Author: query.GetAuthor(),
		From:   query.GetFrom().AsTime(),
		To:     query.GetTo().AsTime(),
	}

	g, ctx := errgroup.WithContext(ctx)

	var count uint64
	var tasks []asynctask.Task
	g.Go(func() error {
		var err error
		count, err = s.tasks.CountTasks(ctx, filter)
		return err
	})

	g.Go(func() error {
		var err error
		tasks, err = s.tasks.ListTasks(ctx, filter, limit, offset)
		return err
	})

	if err := g.Wait(); err != nil {
		return nil, status.Errorf(codes.Internal, "failed to list tasks: %v", err)
	}

	var res = make([]*perforator.Task, 0, limit)
	for _, task := range tasks {
		res = append(res, &perforator.Task{
			Meta:   task.Meta,
			Spec:   task.Spec,
			Status: task.Status,
			Result: task.Result,
		})
	}

	return &perforator.ListTasksResponse{
		Tasks:      res,
		TotalCount: int64(count),
	}, nil
}

func (s *PerforatorServer) runAsyncTasks(ctx context.Context) error {
	ticker := time.NewTicker(time.Second)

	for {
		select {
		case <-ctx.Done():
			return ctx.Err()
		case <-ticker.C:
		}

		for {
			spawned, err := s.pollTasks(ctx)
			if err != nil {
				return err
			}
			if !spawned {
				break
			}
		}
	}
}

func (s *PerforatorServer) pollTasks(ctx context.Context) (spawned bool, err error) {
	if err := s.tasksemaphore.Acquire(ctx, 1); err != nil {
		return false, err
	}
	defer func() {
		if !spawned {
			s.tasksemaphore.Release(1)
		}
	}()

	task, stop, err := s.tasks.PickTask(ctx, s.c.Tasks.Pool)
	if err != nil {
		s.l.Warn(ctx, "Failed to pick async task", log.Error(err))
		return false, nil
	}

	if task == nil {
		return false, nil
	}

	go s.runTask(ctx, task, stop)
	return true, nil
}

// taskUserError is a wrapper for task errors that are not Perforator fault.
type taskUserError struct {
	e error
}

func (t taskUserError) Error() string {
	return t.e.Error()
}

func (t taskUserError) Unwrap() error {
	return t.e
}

func isUserError(err error) bool {
	var userError taskUserError
	if errors.As(err, &userError) {
		return true
	}
	if s, ok := status.FromError(err); ok {
		switch s.Code() {
		case codes.NotFound, codes.InvalidArgument, codes.PermissionDenied, codes.Unauthenticated:
			return true
		}
	}

	return false
}

func (s *PerforatorServer) runTask(ctx context.Context, task *asynctask.Task, stop func()) {
	release := sync.OnceFunc(func() { s.tasksemaphore.Release(1) })
	defer release()
	defer stop()

	kind := s.taskKindString(task.GetSpec())
	metricTags := map[string]string{"kind": kind}
	s.metrics.tasksRunningCount.With(metricTags).Add(1)
	defer s.metrics.tasksRunningCount.With(metricTags).Add(-1)

	startTime := time.Now()
	creationTime := time.UnixMicro(task.GetMeta().GetCreationTime())
	s.metrics.tasksWaitDuration.With(metricTags).RecordDuration(time.Since(creationTime))

	ctx = otel.GetTextMapPropagator().Extract(ctx, propagation.MapCarrier(task.Spec.GetTraceBaggage().GetBaggage()))
	ctx, span := otel.Tracer("TaskService").Start(ctx, "PerforatorServer.runTask")
	defer span.End()

	ctx = auth.ContextWithUser(ctx, &auth.User{Login: task.GetMeta().GetAuthor()})
	ctx = xlog.WrapContext(ctx, log.String("task.id", string(task.ID)))

	s.l.Info(ctx, "Starting async task")
	s.metrics.tasksStartedCount.With(metricTags).Inc()

	res, err := s.runTaskImpl(ctx, task.GetSpec(), release)
	if err != nil {
		if !isUserError(err) {
			s.metrics.tasksFailedCount.With(metricTags).Inc()
			s.metrics.tasksProcessingFailedDuration.With(metricTags).RecordDuration(time.Since(creationTime))
			s.metrics.tasksExecutionFailedDuration.With(metricTags).RecordDuration(time.Since(startTime))
			s.l.Error(ctx, "Failed async task", log.Error(err))
		}

		if err := s.tasks.FailTask(ctx, task.ID, err.Error()); err != nil {
			s.l.Error(ctx, "Failed to store task failure", log.Error(err))
		}

		span.SetStatus(otelcodes.Error, err.Error())
		span.RecordError(err)
		return
	}

	if err := s.tasks.FinishTask(ctx, task.ID, res); err != nil {
		s.metrics.tasksFailedCount.With(metricTags).Inc()
		s.l.Error(ctx, "Failed to store task result", log.Error(err))
		return
	}

	s.metrics.tasksFinishedCount.With(metricTags).Inc()
	s.metrics.tasksProcessingSucceededDuration.With(metricTags).RecordDuration(time.Since(creationTime))
	s.metrics.tasksExecutionSucceededDuration.With(metricTags).RecordDuration(time.Since(startTime))
	s.l.Info(ctx, "Finished async task")
}

func (s *PerforatorServer) isBannedUser(user string) bool {
	return s.bannedUsers.IsBanned(user)
}

func (s *PerforatorServer) runTaskImpl(ctx context.Context, spec *perforator.TaskSpec, release func()) (*perforator.TaskResult, error) {
	if user := auth.UserFromContext(ctx); user != nil && s.isBannedUser(user.Login) {
		s.l.Error(ctx, "User is banned, skipping task", log.String("user", user.Login))
		return nil, taskUserError{e: fmt.Errorf("user %s is banned", user.Login)}
	}

	result := &perforator.TaskResult{}

	switch v := spec.GetKind().(type) {
	case *perforator.TaskSpec_MergeProfiles:
		res, err := s.MergeProfiles(ctx, v.MergeProfiles)
		if err != nil {
			if errors.Is(err, merge.ErrNoProfilesToMerge) {
				return nil, taskUserError{
					e: err,
				}
			}
			return nil, err
		}
		result.Kind = &perforator.TaskResult_MergeProfiles{MergeProfiles: res}
		return result, nil

	case *perforator.TaskSpec_DiffProfiles:
		// Since diff task spawns two merge tasks, it can deadlock if limited
		release()
		res, err := s.DiffProfiles(ctx, v.DiffProfiles)
		if err != nil {
			if status.Code(err) == codes.ResourceExhausted {
				return nil, taskUserError{e: err}
			}
			return nil, err
		}
		result.Kind = &perforator.TaskResult_DiffProfiles{DiffProfiles: res}
		return result, nil

	case *perforator.TaskSpec_GeneratePGOProfile:
		res, err := s.GeneratePGOProfile(ctx, v.GeneratePGOProfile)
		if err != nil {
			return nil, err
		}
		result.Kind = &perforator.TaskResult_GeneratePGOProfile{GeneratePGOProfile: res}
		return result, nil

	default:
		return nil, fmt.Errorf("unsupported task kind %+v", v)
	}
}

func (s *PerforatorServer) taskKindString(spec *perforator.TaskSpec) string {
	switch spec.GetKind().(type) {
	case *perforator.TaskSpec_MergeProfiles:
		return "MergeProfiles"
	case *perforator.TaskSpec_DiffProfiles:
		return "DiffProfiles"
	case *perforator.TaskSpec_GeneratePGOProfile:
		return "GeneratePGOProfile"
	default:
		return "UnknownTaskKind"
	}
}

func (s *PerforatorServer) waitTasks(ctx context.Context, taskIDs ...string) ([]*perforator.TaskResult, error) {
	ticker := time.NewTicker(time.Second)
	defer ticker.Stop()

	results := make([]*perforator.TaskResult, len(taskIDs))
	runningTasks := len(taskIDs)

	for runningTasks > 0 {
		select {
		case <-ctx.Done():
			return nil, ctx.Err()
		case <-ticker.C:
		}

		for i, taskID := range taskIDs {
			if results[i] != nil {
				continue
			}

			t, err := s.tasks.GetTask(ctx, asynctask.TaskID(taskID))
			if err != nil {
				s.l.Error(ctx, "Failed to poll task", log.String("id", taskID), log.Error(err))
				continue
			}

			state := t.GetStatus().GetState()
			if !asynctask.IsFinalState(state) {
				continue
			}

			switch state {
			case perforator.TaskState_Failed:
				return nil, fmt.Errorf("subtask failed after %d attempts: %s",
					len(t.GetStatus().GetAttempts()),
					t.GetStatus().GetError(),
				)
			case perforator.TaskState_Finished:
				results[i] = t.GetResult()
				runningTasks--
			}
		}
	}

	return results, nil
}
