CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_unfinished_tasks_by_author
    ON tasks ((COALESCE(meta->>'Author', '')))
    WHERE status->>'State' IN ('Created', 'Running');
