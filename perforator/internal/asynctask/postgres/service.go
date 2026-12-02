package postgrestaskservice

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"os"
	"time"

	sq "github.com/Masterminds/squirrel"
	"github.com/gofrs/uuid"
	_ "github.com/jackc/pgx/v5/stdlib"
	"github.com/jmoiron/sqlx"
	hasql "golang.yandex/hasql/sqlx"

	"github.com/yandex/perforator/library/go/core/log"
	"github.com/yandex/perforator/library/go/core/metrics"
	"github.com/yandex/perforator/perforator/internal/asynctask"
	"github.com/yandex/perforator/perforator/pkg/xlog"
	"github.com/yandex/perforator/perforator/proto/perforator"
)

const (
	tasksTable            = "tasks"
	idempotencyIndexTable = "tasks_idempotency_index"
)

type TaskService struct {
	logger   xlog.Logger
	cluster  *hasql.Cluster
	config   *Config
	hostname string

	pingPeriod  time.Duration
	pingTimeout time.Duration
}

func NewTaskService(
	config *Config,
	cluster *hasql.Cluster,
	logger xlog.Logger,
	metrics metrics.Registry,
) (*TaskService, error) {
	config.fillDefault()

	logger = logger.WithName("TaskService")

	hostname, err := os.Hostname()
	if err != nil {
		return nil, fmt.Errorf("failed to get self hostname: %w", err)
	}

	service := &TaskService{
		logger:      logger,
		cluster:     cluster,
		config:      config,
		hostname:    hostname,
		pingPeriod:  config.PingPeriod,
		pingTimeout: config.PingTimeout,
	}

	return service, nil
}

func (s *TaskService) GetTask(ctx context.Context, id asynctask.TaskID) (*asynctask.Task, error) {
	alive, err := s.cluster.WaitForAlive(ctx)
	if err != nil {
		return nil, err
	}

	var row TaskRow
	err = alive.DBx().GetContext(
		ctx,
		&row,
		`SELECT id, idempotency_key, meta, spec, status, result
		FROM tasks
		WHERE id = $1`,
		string(id),
	)
	if err != nil {
		return nil, err
	}

	task, err := RowToTask(&row)
	if err != nil {
		return nil, err
	}

	return task, nil
}

func enrichBuilderWithTaskFilter(builder sq.SelectBuilder, filter *asynctask.TaskFilter) sq.SelectBuilder {
	if filter == nil {
		return builder
	}
	if author := filter.Author; author != "" {
		builder = builder.Where(sq.Expr("(meta->>'Author') = ?", author))
	}

	if ts := filter.From.UnixMicro(); ts != 0 {
		builder = builder.Where(sq.Expr("(meta->>'CreationTime')::bigint > ?", ts))
	}

	if ts := filter.To.UnixMicro(); ts != 0 {
		builder = builder.Where(sq.Expr("(meta->>'CreationTime')::bigint < ?", ts))
	}

	return builder
}

func (s *TaskService) CountTasks(ctx context.Context, filter *asynctask.TaskFilter) (uint64, error) {
	alive, err := s.cluster.WaitForAlive(ctx)
	if err != nil {
		return 0, fmt.Errorf("can't list tasks: %w", err)
	}

	builder := sq.Select("count(*)").
		From(tasksTable).
		PlaceholderFormat(sq.Dollar)

	builder = enrichBuilderWithTaskFilter(builder, filter)

	query, args, err := builder.ToSql()
	if err != nil {
		return 0, fmt.Errorf("can't list tasks: %w", err)
	}
	s.logger.Debug(ctx, "Counting tasks in postgres", log.String("sql", query), log.Array("args", args))

	row := alive.DBx().QueryRowContext(ctx, query, args...)
	if err = row.Err(); err != nil {
		return 0, err
	}

	var count uint64
	if err := row.Scan(&count); err != nil {
		return 0, fmt.Errorf("can't list tasks: %w", err)
	}

	return count, nil
}

func (s *TaskService) ListTasks(ctx context.Context, filter *asynctask.TaskFilter, limit uint64, offset uint64) ([]asynctask.Task, error) {
	alive, err := s.cluster.WaitForAlive(ctx)
	if err != nil {
		return nil, fmt.Errorf("can't list tasks: %w", err)
	}

	builder := sq.Select("id, idempotency_key, meta, spec, status, result").
		From(tasksTable).
		OrderBy("(meta->>'CreationTime')::bigint DESC").
		Offset(offset).
		Limit(limit).
		PlaceholderFormat(sq.Dollar)

	builder = enrichBuilderWithTaskFilter(builder, filter)

	query, args, err := builder.ToSql()
	if err != nil {
		return nil, fmt.Errorf("can't list tasks: %w", err)
	}

	var rows []*TaskRow
	if err = alive.DBx().SelectContext(ctx, &rows, query, args...); err != nil {
		return nil, fmt.Errorf("can't list tasks: %w", err)
	}

	tasks, err := RowsToTasks(rows)
	if err != nil {
		return nil, fmt.Errorf("can't list tasks: %w", err)
	}

	return tasks, nil
}

func (s *TaskService) AddTask(
	ctx context.Context,
	meta *perforator.TaskMeta,
	spec *perforator.TaskSpec,
) (asynctask.TaskID, error) {
	if meta == nil || spec == nil {
		return "", fmt.Errorf("can't add task: nil meta or spec")
	}
	primary, err := s.cluster.WaitForPrimary(ctx)
	if err != nil {
		return "", err
	}

	var id asynctask.TaskID
	id, err = s.genID()
	if err != nil {
		return "", err
	}

	meta.ID = string(id)
	meta.CreationTime = time.Now().UnixMicro()

	row, err := TaskToRow(&asynctask.Task{
		ID:   id,
		Meta: meta,
		Spec: spec,
		Status: &perforator.TaskStatus{
			State: perforator.TaskState_Created,
		},
		Result: &perforator.TaskResult{},
	})
	if err != nil {
		return "", fmt.Errorf("failed to marshal row: %w", err)
	}

	if limit := s.config.UnfinishedTasksPerUserLimit; limit > 0 {
		return addTaskWithLimit(ctx, primary.DBx(), row, meta.GetAuthor(), limit)
	}
	return insertTask(ctx, primary.DBx(), row)
}

func addTaskWithLimit(ctx context.Context, db *sqlx.DB, row *TaskRow, author string, limit uint32) (asynctask.TaskID, error) {
	tx, err := db.BeginTxx(ctx, &sql.TxOptions{Isolation: sql.LevelReadCommitted})
	if err != nil {
		return "", fmt.Errorf("failed to start task admission transaction: %w", err)
	}
	defer func() { _ = tx.Rollback() }()

	// Serialize submissions from the same author across proxies.
	_, err = tx.ExecContext(ctx, `SELECT pg_advisory_xact_lock(hashtextextended($1, 0))`, "perforator:task-admission:"+author)
	if err != nil {
		return "", fmt.Errorf("failed to lock task admission for author: %w", err)
	}

	var existingID sql.NullString
	var unfinished int64
	err = tx.QueryRowContext(
		ctx,
		`SELECT
			(SELECT id FROM tasks WHERE idempotency_key = $2),
			(SELECT count(*) FROM tasks
			 WHERE COALESCE(meta->>'Author', '') = $1
			 AND status->>'State' IN ('Created', 'Running'))`,
		author,
		row.IdempotencyKey,
	).Scan(&existingID, &unfinished)
	if err != nil {
		return "", fmt.Errorf("failed to check task admission: %w", err)
	}
	if existingID.Valid {
		return asynctask.TaskID(existingID.String), nil
	}
	if unfinished >= int64(limit) {
		return "", &asynctask.UnfinishedTaskLimitError{Author: author, Unfinished: unfinished, Limit: limit}
	}

	id, err := insertTask(ctx, tx, row)
	if err != nil {
		return "", err
	}
	if err := tx.Commit(); err != nil {
		return "", fmt.Errorf("failed to commit task admission: %w", err)
	}
	return id, nil
}

func insertTask(ctx context.Context, db sqlx.QueryerContext, row *TaskRow) (asynctask.TaskID, error) {
	var id asynctask.TaskID
	err := sqlx.GetContext(
		ctx,
		db,
		&id,
		// we need DO UPDATE SET for RETURNING to work. It only works for the last inserted row.
		// If row was not inserted (e.g. DO NOTHING), it will not return any id.
		`INSERT INTO tasks (id, idempotency_key, meta, spec, status, result)
            VALUES ($1, $2, $3, $4, $5, $6)
            ON CONFLICT (idempotency_key)
			DO UPDATE SET idempotency_key = EXCLUDED.idempotency_key
            RETURNING id`,
		row.ID, row.IdempotencyKey, row.Meta, row.Spec, row.Status, row.Result,
	)
	if err != nil {
		return "", fmt.Errorf("failed get or insert: %w", err)
	}

	return id, nil
}

func (s *TaskService) FinishTask(ctx context.Context, id asynctask.TaskID, result *perforator.TaskResult) error {
	return s.updateTask(ctx, id, func(task *asynctask.Task) error {
		if task.GetStatus().State == perforator.TaskState_Finished {
			return asynctask.ErrTaskAlreadyFinished
		}
		task.GetStatus().State = perforator.TaskState_Finished
		task.Result = result
		return nil
	})
}

func (s *TaskService) FailTask(ctx context.Context, id asynctask.TaskID, err string) error {
	return s.updateTask(ctx, id, func(task *asynctask.Task) error {
		if task.GetStatus().State == perforator.TaskState_Finished {
			return asynctask.ErrTaskAlreadyFinished
		}
		task.GetStatus().State = perforator.TaskState_Failed
		task.GetStatus().Error = err
		return nil
	})
}

func (s *TaskService) pickTask(ctx context.Context, pool string) (task *asynctask.Task, stop func(), err error) {
	primary, err := s.cluster.WaitForPrimary(ctx)
	if err != nil {
		return
	}

	tx, err := primary.DBx().BeginTxx(ctx, &sql.TxOptions{})
	if err != nil {
		err = fmt.Errorf("failed to start tx: %w", err)
		return
	}
	defer func() {
		_ = tx.Rollback()
	}()

	t, err := s.selectNextTask(ctx, pool, tx)
	if err != nil {
		return
	}
	if t == nil {
		return
	}

	if err = s.lockTask(ctx, tx, t); err != nil {
		return
	}

	if err = tx.Commit(); err != nil {
		return
	}

	if t.GetStatus().GetState() != perforator.TaskState_Running {
		err = asynctask.ErrAttemptsLimitReached
		return
	}

	stop = s.startPingTask(ctx, t.ID)
	task = t
	err = nil

	return
}

func (s *TaskService) PickTask(ctx context.Context, pool string) (task *asynctask.Task, stop func(), err error) {
	for {
		select {
		case <-ctx.Done():
			return nil, nil, ctx.Err()
		default:
		}

		task, stop, err = s.pickTask(ctx, pool)
		if errors.Is(err, asynctask.ErrAttemptsLimitReached) {
			continue
		}
		return
	}
}

func (s *TaskService) selectNextTask(ctx context.Context, pool string, tx *sqlx.Tx) (*asynctask.Task, error) {
	deadline := time.Now().Add(-s.pingTimeout)

	var row TaskRow
	err := tx.QueryRowContext(
		ctx,
		`SELECT id, idempotency_key, meta, spec, status, result
		FROM tasks
		WHERE (
			(status->>'State' = 'Running' AND (status->>'LastPing')::bigint < $1)
			OR status->>'State' = 'Created'
		)
		AND (
			-- If a non-empty pool name, pick only that pool      
			($2 <> '' AND meta->>'Pool' = $2)   
			OR
			-- If empty, pick only tasks with empty Pool field or no field at all      
			($2 = '' AND (meta->>'Pool' IS NULL OR meta->>'Pool' = ''))
		)
		ORDER BY (meta->>'CreationTime')::bigint, id
		LIMIT 1
		FOR UPDATE`,
		deadline.UnixMicro(),
		pool,
	).Scan(&row.ID, &row.IdempotencyKey, &row.Meta, &row.Spec, &row.Status, &row.Result)
	if err != nil && errors.Is(err, sql.ErrNoRows) {
		return nil, nil
	}

	if err != nil {
		return nil, fmt.Errorf("failed to select next task: %w", err)
	}

	task, err := RowToTask(&row)
	if err != nil {
		return nil, fmt.Errorf("failed to marshal task: %w", err)
	}

	return task, nil
}

func (s *TaskService) lockTask(ctx context.Context, tx *sqlx.Tx, task *asynctask.Task) error {
	attemptCount := len(task.GetStatus().GetAttempts())
	if attemptCount >= s.config.MaxAttempts {
		s.logger.Warn(ctx, "Failing task after too many attempts",
			logTask(task.ID),
			log.Time("lastping", time.UnixMicro(task.GetStatus().GetLastPing())),
		)
		task.GetStatus().State = perforator.TaskState_Failed
		task.GetStatus().Error = "Too many execution attempts"
		return s.putTask(ctx, tx, task)
	}

	if state := task.GetStatus().State; state == perforator.TaskState_Running {
		prev := ""
		if attemptCount > 0 {
			prev = task.GetStatus().GetAttempts()[attemptCount-1].GetExecutor()
		}

		s.logger.Warn(ctx, "Locking stale task",
			logTask(task.ID),
			log.String("state", state.String()),
			log.String("prevhost", prev),
			log.Time("lastping", time.UnixMicro(task.GetStatus().GetLastPing())),
		)
	} else {
		s.logger.Info(ctx, "Locking new task",
			logTask(task.ID),
			log.String("state", state.String()),
		)
	}

	now := time.Now().UnixMicro()
	task.GetStatus().State = perforator.TaskState_Running
	task.GetStatus().LastPing = now
	task.GetStatus().Attempts = append(task.GetStatus().Attempts, &perforator.TaskExecution{
		Executor:  s.hostname,
		StartTime: now,
	})

	return s.putTask(ctx, tx, task)
}

func (s *TaskService) startPingTask(ctx context.Context, id asynctask.TaskID) (stop func()) {
	done := make(chan bool, 1)

	go func() {
		ticker := time.NewTicker(s.pingPeriod)
		for {
			select {
			case <-done:
				return
			case <-ctx.Done():
				return
			case <-ticker.C:
			}

			if err := s.pingTask(ctx, id); err != nil {
				s.logger.Warn(ctx, "Failed to ping task",
					logTask(id),
					log.Error(err),
				)
			}
		}
	}()

	return func() {
		close(done)
	}
}

func (s *TaskService) pingTask(ctx context.Context, id asynctask.TaskID) error {
	return s.updateTask(ctx, id, func(task *asynctask.Task) error {
		now := time.Now().UnixMicro()
		task.GetStatus().LastPing = now
		if l := len(task.GetStatus().GetAttempts()); l > 0 {
			task.GetStatus().GetAttempts()[l-1].LastSeenTime = now
		}
		return nil
	})
}

func (s *TaskService) updateTask(ctx context.Context, id asynctask.TaskID, cb func(task *asynctask.Task) error) error {
	primary, err := s.cluster.WaitForPrimary(ctx)
	if err != nil {
		return err
	}

	tx, err := primary.DBx().BeginTxx(ctx, &sql.TxOptions{})
	if err != nil {
		return fmt.Errorf("failed to start tx: %w", err)
	}
	defer func() {
		_ = tx.Rollback()
	}()

	task, err := s.getTaskForUpdate(ctx, tx, id)
	if err != nil {
		return err
	}

	err = cb(task)
	if err != nil {
		return err
	}

	err = s.putTask(ctx, tx, task)
	if err != nil {
		return err
	}

	return tx.Commit()
}

func (s *TaskService) getTaskForUpdate(ctx context.Context, tx *sqlx.Tx, id asynctask.TaskID) (*asynctask.Task, error) {
	var row TaskRow
	err := tx.GetContext(
		ctx,
		&row,
		`SELECT id, idempotency_key, meta, spec, status, result
		FROM tasks
		WHERE id = $1
		FOR UPDATE`,
		string(id),
	)
	if err != nil {
		return nil, err
	}

	task, err := RowToTask(&row)
	if err != nil {
		return nil, err
	}

	return task, nil
}

func (s *TaskService) putTask(ctx context.Context, tx *sqlx.Tx, task *asynctask.Task) error {
	row, err := TaskToRow(task)
	if err != nil {
		return err
	}

	_, err = tx.ExecContext(ctx,
		`INSERT INTO tasks (id, idempotency_key, meta, spec, status, result)
		VALUES ($1, $2, $3, $4, $5, $6)
		ON CONFLICT (id) DO UPDATE
		SET idempotency_key = EXCLUDED.idempotency_key,
			meta = EXCLUDED.meta,
			spec = EXCLUDED.spec,
			status = EXCLUDED.status,
			result = EXCLUDED.result`,
		row.ID, row.IdempotencyKey, row.Meta, row.Spec, row.Status, row.Result)
	if err != nil {
		return err
	}

	return nil
}

func (s *TaskService) genID() (asynctask.TaskID, error) {
	id, err := uuid.NewV4()
	if err != nil {
		return "", err
	}
	return asynctask.TaskID(id.String()), nil
}

func logTask(id asynctask.TaskID) log.Field {
	return log.String("task.id", string(id))
}
