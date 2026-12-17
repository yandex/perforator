import { useEffect } from 'react';

import { useInfiniteQuery, useQueries, useQuery } from '@tanstack/react-query';

import type { ClusterTopGeneration, ClusterTopQueryMetrics, ClusterTopQueryRow } from 'src/generated/perforator/proto/perforator/perforator';
import { ClusterTopDimension as Dimension, ClusterTopGenerationStatus, ClusterTopMetric, ClusterTopQueryOrder_SortDirection as Direction, ClusterTopStringFilter_FieldName as Field } from 'src/generated/perforator/proto/perforator/perforator';
import { apiClient } from 'src/utils/api';

import { type Build, buildKey, type FunctionView } from './functionView';
import i18n from './i18n';
import { getGenerationCachePolicy, PAGE_LIMIT } from './queries';


export interface DetailsProps {
    generation: ClusterTopGeneration;
    functionName: string;
}

const maxOffset = 10000;
const sourcePageSize = '1000';
const defaultOrder = { Metric: ClusterTopMetric.SelfCPU, Direction: Direction.Descending };

function exact(field: Field, value: string) {
    return { String: { Field: field, Exact: value } };
}

function buildFilters(build: Build) {
    // Missing key fields represent empty stored strings. Omitting them would mix builds.
    return [exact(Field.BuildID, build.BuildID ?? ''), exact(Field.CommitID, build.CommitID ?? ''), exact(Field.BinaryPath, build.BinaryPath ?? '')];
}

type Filters = ReturnType<typeof exact>[];

function breakdownQuery({ generation, functionName }: DetailsProps, filters: Filters) {
    return { Generation: generation.ID, Filters: [exact(Field.Function, functionName), ...filters] };
}

function useBreakdown(scope: DetailsProps, groupBy: Dimension[], filters: Filters, limit = PAGE_LIMIT) {
    const query = breakdownQuery(scope, filters);
    const result = useInfiniteQuery({
        queryKey: ['clusterTop', 'functionDetails', query, groupBy, defaultOrder, limit, scope.generation.GenerationStatus],
        initialPageParam: 0,
        queryFn: async ({ pageParam, signal }) => (await apiClient.queryClusterTop({
            Query: query,
            GroupBy: groupBy,
            OrderBy: [defaultOrder],
            Pagination: { Limit: limit, Offset: String(pageParam) },
        }, { signal })).data,
        getNextPageParam: (lastPage, _pages, offset) => {
            const nextOffset = offset + Number(limit);
            return lastPage.HasMore && nextOffset <= maxOffset ? nextOffset : undefined;
        },
        ...getGenerationCachePolicy(scope.generation.GenerationStatus),
        retry: false,
    });
    const pages = result.data?.pages;
    return { result, query, rows: pages?.flatMap(page => page.Rows ?? []) ?? [], more: Boolean(pages?.at(-1)?.HasMore) };
}

function sumMetrics(rows: ClusterTopQueryRow[]) {
    const sum = { SelfCPU: 0, CumulativeCPU: 0 };
    for (const { Metrics } of rows) {
        sum.SelfCPU += Metrics?.SelfCPU ?? 0;
        sum.CumulativeCPU += Metrics?.CumulativeCPU ?? 0;
    }
    return sum;
}

export function useTotals(
    generation: ClusterTopGeneration,
    { query, rows, more, hideShares }: ReturnType<typeof useBreakdown> & { hideShares?: boolean },
    parent?: ClusterTopQueryMetrics,
) {
    // Only completed generations can safely reuse a parent from an earlier request.
    const fixed = generation.GenerationStatus === ClusterTopGenerationStatus.COMPLETED ? parent : undefined;
    const aggregate = useQuery({
        queryKey: ['clusterTop', 'breakdownTotals', query, generation.GenerationStatus],
        enabled: more && !fixed && !hideShares,
        queryFn: async ({ signal }) => {
            const { data } = await apiClient.queryClusterTop({
                Query: query, GroupBy: [Dimension.Function], OrderBy: [], Pagination: { Limit: '1', Offset: '0' },
            }, { signal });
            const row = data.Rows?.[0];
            if (!row?.Metrics) {
                throw new Error(i18n('totalsUnavailable'));
            }
            return row;
        },
        ...getGenerationCachePolicy(generation.GenerationStatus),
        retry: 1,
    });
    if (hideShares) {
        return {};
    }
    const failed = more && !fixed && aggregate.isError;
    return {
        totals: more ? fixed ?? (failed ? undefined : aggregate.data?.Metrics) : sumMetrics(rows),
        hasSourceLines: more && !failed ? aggregate.data?.HasSourceLines : undefined,
        failure: failed ? aggregate : undefined,
    };
}

export function useSourceLines(scope: DetailsProps, build: Build) {
    const page = useBreakdown(scope, [Dimension.Filename, Dimension.SourceLine], buildFilters(build), sourcePageSize);
    const { data, fetchNextPage, fetchStatus, hasNextPage, isSuccess } = page.result;
    useEffect(() => {
        if (hasNextPage && isSuccess && fetchStatus === 'idle') {
            fetchNextPage({ cancelRefetch: false });
        }
    }, [data?.pages.length, fetchNextPage, fetchStatus, hasNextPage, isSuccess]);

    // A live ranking can shift between offsets. Count a location only on its first page.
    const files = new Map<string, Map<number, ClusterTopQueryRow['Metrics']>>();
    const peaks = { SelfCPU: 0, CumulativeCPU: 0 };
    const rows = page.rows.filter(({ Key: key, Metrics: metrics }) => {
        const file = key?.Filename ?? '';
        const line = key?.SourceLine ?? 0;
        const samples = files.get(file) ?? new Map();
        if (samples.has(line)) {
            return false;
        }
        samples.set(line, metrics);
        files.set(file, samples);
        if (file && line > 0) {
            peaks.SelfCPU = Math.max(peaks.SelfCPU, metrics?.SelfCPU ?? 0);
            peaks.CumulativeCPU = Math.max(peaks.CumulativeCPU, metrics?.CumulativeCPU ?? 0);
        }
        return true;
    });
    const overlap = rows.length !== page.rows.length;
    // Even disjoint pages can come from different snapshots of a live generation.
    const paginated = Boolean(data?.pages[0]?.HasMore);
    const hideShares = overlap || (paginated && scope.generation.GenerationStatus !== ClusterTopGenerationStatus.COMPLETED);
    return { ...page, rows, files, peaks, overlap, hideShares };
}

// A link may point beyond the loaded pages. Resolve those rows directly and
// apply the same Self / dimension ordering as the server, regardless of click order.
export function useRankedRows(scope: DetailsProps & { view: FunctionView }, path?: string) {
    const { view } = scope;
    // Each path loads its own builds, so fetch only five paths at a time.
    const isPathList = path === undefined;
    const groupBy = isPathList ? [Dimension.BinaryPath] : [Dimension.BuildID, Dimension.CommitID, Dimension.BinaryPath];
    const byPath = (value: string) => [exact(Field.BinaryPath, value)];
    const page = useBreakdown(scope, groupBy, isPathList ? [] : byPath(path), isPathList ? '5' : PAGE_LIMIT);
    const open = view.openBuilds ?? [];
    const listed = new Set(page.rows.map(row => buildKey(row.Key ?? {})));
    const targets: Build[] = isPathList
        ? [...new Set([...(view.openBinaries ?? []), ...open.map(build => build.BinaryPath ?? '')])].map(BinaryPath => ({ BinaryPath }))
        : open.filter(build => (build.BinaryPath ?? '') === path);
    const missing = page.more ? targets.filter(key => !listed.has(buildKey(key))) : [];
    const linked = useQueries({
        queries: missing.map(key => {
            const query = breakdownQuery(scope, isPathList ? byPath(key.BinaryPath ?? '') : buildFilters(key));
            return {
                queryKey: ['clusterTop', 'linkedRow', query, groupBy],
                queryFn: async ({ signal }: { signal: AbortSignal }) => (await apiClient.queryClusterTop({
                    Query: query, GroupBy: groupBy, OrderBy: [], Pagination: { Limit: '1', Offset: '0' },
                }, { signal })).data.Rows?.[0] ?? null,
                ...getGenerationCachePolicy(scope.generation.GenerationStatus),
                retry: false,
            };
        }),
    });
    const extra = linked.flatMap(item => item.data ? [item.data] : []);
    extra.sort((a, b) => {
        const diff = (b.Metrics?.SelfCPU ?? 0) - (a.Metrics?.SelfCPU ?? 0);
        if (diff) {
            return diff;
        }
        for (const field of ['BuildID', 'CommitID', 'BinaryPath'] as const) {
            const left = a.Key?.[field] ?? '';
            const right = b.Key?.[field] ?? '';
            if (left !== right) {
                return left < right ? -1 : 1;
            }
        }
        return 0;
    });
    const error = linked.find(item => item.error)?.error;
    return { ...page, rows: [...page.rows, ...extra], linkedError: error, linking: linked.some(item => item.isPending) };
}
