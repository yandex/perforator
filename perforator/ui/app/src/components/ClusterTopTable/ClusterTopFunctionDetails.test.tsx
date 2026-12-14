import { AxiosHeaders } from 'axios';
import { useLocation } from 'react-router-dom';

import { afterEach, expect, it, jest } from '@jest/globals';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import type { ClusterTopQueryRow } from 'src/generated/perforator/proto/perforator/perforator';
import { ClusterTopDimension, ClusterTopGenerationStatus } from 'src/generated/perforator/proto/perforator/perforator';
import { renderWithRouter } from 'src/test/renderWithRouter';
import { apiClient } from 'src/utils/api';

import { ClusterTopFunctionDetails } from './ClusterTopFunctionDetails';


const generation = { ID: 212, From: '', To: '', GenerationStatus: ClusterTopGenerationStatus.COMPLETED };
const functionName = 'codec::operator%';
const exactFunction = { String: { Field: 'Function', Exact: functionName } };

function Location() {
    return <output aria-label="URL">{useLocation().search}</output>;
}

const defaultUrl = '/cluster-top?generation=212&query=codec&function=codec%3A%3Aoperator%25&view=source&build_id=old';

interface SetupOptions {
    url?: string;
    partialBinaries?: boolean;
    functionHasLines?: boolean;
    buildsPerPage?: number;
    status?: ClusterTopGenerationStatus;
    failTotals?: boolean;
    sourceRows?: ClusterTopQueryRow[];
}

function setup(builds: ClusterTopQueryRow[], options: SetupOptions = {}) {
    const { url = defaultUrl, partialBinaries, functionHasLines, buildsPerPage = 100 } = options;
    const groups = new Map<string, ClusterTopQueryRow>();
    for (const build of builds) {
        const path = build.Key?.BinaryPath ?? '';
        const group = groups.get(path) ?? { Key: { BinaryPath: path }, Metrics: { SelfCPU: 0, CumulativeCPU: 0 }, HasSourceLines: false };
        group.Metrics!.SelfCPU += build.Metrics?.SelfCPU ?? 0;
        group.Metrics!.CumulativeCPU += build.Metrics?.CumulativeCPU ?? 0;
        group.HasSourceLines ||= build.HasSourceLines !== false;
        groups.set(path, group);
    }
    const request = jest.spyOn(apiClient, 'queryClusterTop').mockImplementation(async params => {
        const value = (field: string) => params.Query?.Filters.find(filter => filter.String?.Field === field)?.String?.Exact;
        const path = value('BinaryPath');
        const build = value('BuildID');
        let rows: ClusterTopQueryRow[];
        let hasMore = false;
        if (params.GroupBy.includes(ClusterTopDimension.Function)) {
            if (options.failTotals) {
                throw new Error('HTTP 503');
            }
            rows = [{ HasSourceLines: functionHasLines, Key: { Function: functionName }, Metrics: { SelfCPU: 10, CumulativeCPU: 20 } }];
        } else if (params.GroupBy.includes(ClusterTopDimension.BuildID)) {
            rows = builds.filter(row => (row.Key?.BinaryPath ?? '') === path && (build === undefined ||
                ((row.Key?.BuildID ?? '') === build && (row.Key?.CommitID ?? '') === value('CommitID'))))
                .sort((a, b) => (b.Metrics?.SelfCPU ?? 0) - (a.Metrics?.SelfCPU ?? 0));
            const offset = Number(params.Pagination?.Offset ?? 0) / 100 * buildsPerPage;
            hasMore = rows.length > offset + buildsPerPage;
            rows = rows.slice(offset, offset + buildsPerPage);
        } else if (params.GroupBy.includes(ClusterTopDimension.BinaryPath)) {
            rows = [...groups.values()].filter(row => path === undefined || row.Key?.BinaryPath === path)
                .sort((a, b) => b.Metrics!.SelfCPU - a.Metrics!.SelfCPU);
            if (path === undefined) {
                const offset = Number(params.Pagination?.Offset);
                const limit = partialBinaries ? 1 : Number(params.Pagination?.Limit);
                hasMore = (partialBinaries && offset === 0) || rows.length > offset + limit;
                rows = rows.slice(offset, offset + limit);
            }
        } else if (options.sourceRows) {
            rows = options.sourceRows;
        } else {
            const line = params.Pagination?.Offset === '0' ? 128 : 129;
            rows = [{ Key: { Filename: 'src/codec.cc', SourceLine: line }, Metrics: { SelfCPU: build === 'a' ? 2 : 3, CumulativeCPU: 4 } }];
            hasMore = line === 128;
        }
        return {
            data: { Generation: generation, Rows: rows, HasMore: hasMore },
            status: 200, statusText: 'OK', headers: {}, config: { headers: new AxiosHeaders() },
        };
    });
    renderWithRouter(
        <QueryClientProvider client={new QueryClient()}>
            <ClusterTopFunctionDetails functionName={functionName} generation={{ ...generation, GenerationStatus: options.status ?? generation.GenerationStatus }}/>
            <Location/>
        </QueryClientProvider>,
        [url],
    );
    return request;
}

afterEach(() => { jest.restoreAllMocks(); });

it('keeps overlapping lines separate across builds of the same binary, including on the next page', async () => {
    const user = userEvent.setup();
    const request = setup(['a', 'b'].map(id => ({ Key: { BinaryPath: 'bin/codec', BuildID: id, CommitID: id + '123' }, Metrics: { SelfCPU: 10, CumulativeCPU: 20 } })));
    await screen.findByRole('button', { name: 'bin/codec · a · a123' });
    expect(request).toHaveBeenCalledTimes(2);
    expect(request.mock.calls[0][0]).toMatchObject({ Query: { Generation: 212, Filters: [exactFunction] }, GroupBy: ['BinaryPath'] });
    for (const id of ['a', 'b']) {
        const toggle = await screen.findByRole('button', { name: `bin/codec · ${id} · ${id}123` });
        await user.click(toggle);
        const group = within(toggle.closest('tbody')!);
        await group.findByText('src/codec.cc:128');
        expect(group.getByText('src/codec.cc:128').closest('a')).toBeNull();
        expect(group.getAllByText(id === 'a' ? '2 (20.00%)' : '3 (30.00%)').length).toBeGreaterThan(0);
        const filters = [exactFunction, { String: { Field: 'BuildID', Exact: id } },
            { String: { Field: 'CommitID', Exact: id + '123' } }, { String: { Field: 'BinaryPath', Exact: 'bin/codec' } }];
        expect(request.mock.lastCall?.[0]).toMatchObject({ Query: { Generation: 212, Filters: filters }, GroupBy: ['Filename', 'SourceLine'] });
        await user.click(group.getByRole('button', { name: 'Load more' }));
        await group.findByText('src/codec.cc:129');
        expect(request.mock.lastCall?.[0]).toMatchObject({ Query: { Filters: filters }, Pagination: { Offset: '100' } });
    }
    await user.click(screen.getByRole('button', { name: 'Back to top functions' }));
    expect(screen.getByLabelText('URL').textContent).toBe('?generation=212&query=codec');
});

it('ranks binary totals before paging builds and paginates each expanded path independently', async () => {
    const user = userEvent.setup();
    const rows = [
        { path: 'bin/proxy', id: 'p1', self: 9 }, { path: 'bin/app', id: 'a1', self: 6 },
        { path: 'bin/app', id: 'a2', self: 5 }, { path: 'bin/proxy', id: 'p2', self: 1 },
    ].map(({ path, id, self }) => ({ Key: { BinaryPath: path, BuildID: id }, Metrics: { SelfCPU: self, CumulativeCPU: self } }));
    const request = setup(rows, { buildsPerPage: 1 });
    await screen.findByRole('button', { name: 'bin/proxy · p1' });
    const app = await screen.findByRole('button', { name: 'bin/app · a1' });
    expect(screen.getAllByRole('table')).toHaveLength(1);
    expect(within(app.closest('tr')!).getAllByText('6 (28.57%)').length).toBeGreaterThan(0);
    await user.click(screen.getByRole('button', { name: 'Load more builds for bin/app' }));
    await screen.findByRole('button', { name: 'bin/app · a2' });
    expect(screen.getAllByRole('button', { name: /^bin\// }).map(button => button.getAttribute('aria-label')))
        .toEqual(['bin/app · a1', 'bin/app · a2', 'bin/proxy · p1']);
    expect(screen.queryByRole('button', { name: 'bin/proxy · p2' })).toBeNull();
    expect(request.mock.lastCall?.[0]).toMatchObject({
        Query: { Filters: [exactFunction, { String: { Field: 'BinaryPath', Exact: 'bin/app' } }] },
        GroupBy: ['BuildID', 'CommitID', 'BinaryPath'], Pagination: { Offset: '100' },
    });
});

it('loads the next ranked paths without changing the displayed shares or fetching source lines', async () => {
    const user = userEvent.setup();
    const rows = Array.from({ length: 6 }, (_, index) => ({
        Key: { BinaryPath: `bin/${index}`, BuildID: 'a' }, Metrics: { SelfCPU: index === 0 ? 5 : 1, CumulativeCPU: 1 },
    }));
    const request = setup(rows);
    const first = await screen.findByRole('button', { name: 'bin/0 · a' });
    await within(first.closest('tr')!).findAllByText('5 (50.00%)');
    expect(screen.queryByRole('button', { name: 'bin/5 · a' })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Load more binaries' }));
    await screen.findByRole('button', { name: 'bin/5 · a' });
    expect(within(first.closest('tr')!).getAllByText('5 (50.00%)').length).toBeGreaterThan(0);
    expect(screen.getAllByRole('button', { name: /^bin\// })).toHaveLength(6);
    expect(request.mock.calls.some(([q]) => q.GroupBy.includes(ClusterTopDimension.SourceLine))).toBe(false);
});

it('opens a lone unknown build and matches empty metadata exactly', async () => {
    const user = userEvent.setup();
    const request = setup([{ Key: {}, Metrics: { SelfCPU: 10, CumulativeCPU: 20 } }]);
    await user.click(await screen.findByRole('button', { name: 'Unknown binary' }));
    await screen.findByText('src/codec.cc:128');
    expect(screen.getByText('Unknown build')).toBeTruthy();
    expect(screen.getByText(/may combine different builds/)).toBeTruthy();
    expect(request.mock.lastCall?.[0].Query?.Filters).toEqual([exactFunction,
        ...['BuildID', 'CommitID', 'BinaryPath'].map(field => ({ String: { Field: field, Exact: '' } }))]);
    const toggle = screen.getByRole('button', { name: 'Unknown binary' });
    await user.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByText('src/codec.cc:128')).toBeNull();
});

it('uses the same static metric headers and keeps descending self order across pages', async () => {
    const user = userEvent.setup();
    const request = setup([{ Key: { BuildID: 'a', BinaryPath: 'bin/codec' }, Metrics: { SelfCPU: 10, CumulativeCPU: 20 } }]);
    await user.click(await screen.findByRole('button', { name: 'bin/codec · a' }));
    await screen.findByText('src/codec.cc:128');
    for (const name of ['Builds', 'Source lines']) {
        const head = within(screen.getByRole('table', { name }).querySelector('thead')!);
        expect(head.getAllByRole('columnheader')).toHaveLength(3);
        for (const label of ['Self, Cores', 'Total, Cores']) {
            const column = within(head.getByRole('columnheader', { name: label }));
            expect(column.getAllByRole('button')).toHaveLength(1);
            expect(column.getByRole('button', { name: /100%/ })).toBeTruthy();
        }
    }
    await user.click(screen.getByRole('button', { name: 'Load more' }));
    await screen.findByText('src/codec.cc:129');
    for (const [q] of request.mock.calls) {
        expect(q.OrderBy).toEqual([{ Metric: 'SelfCPU', Direction: 'Descending' }]);
    }
});

it('restores a linked build even when it is outside the first page of builds', async () => {
    const params = new URLSearchParams({ generation: '212', function: functionName, view: 'builds',
        open_build: JSON.stringify(['linked', 'revision', 'bin/linked']), // eslint-disable-line camelcase -- URL parameter
    });
    const request = setup([{ Key: { BuildID: 'other', BinaryPath: 'bin/other' }, Metrics: { SelfCPU: 10, CumulativeCPU: 20 } },
        { Key: { BuildID: 'first', BinaryPath: 'bin/linked' }, Metrics: undefined },
        { Key: { BuildID: 'linked', CommitID: 'revision', BinaryPath: 'bin/linked' }, Metrics: undefined }], { url: `/cluster-top?${params}`, partialBinaries: true, functionHasLines: true, buildsPerPage: 1 });
    await screen.findByText('src/codec.cc:128');
    expect(screen.getByRole('button', { name: 'bin/linked · linked · revision' }).getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('button', { name: 'bin/other · other' }).getAttribute('aria-expanded')).toBe('false');
    expect(request.mock.calls.find(([query]) => query.GroupBy.includes(ClusterTopDimension.SourceLine))?.[0].Query?.Filters).toEqual([exactFunction,
        ...[['BuildID', 'linked'], ['CommitID', 'revision'], ['BinaryPath', 'bin/linked']].map(([field, value]) => ({
            String: { Field: field, Exact: value },
        }))]);
});

it('orders linked paths and builds by Self and deduplicates equivalent URL keys', async () => {
    const params = new URLSearchParams({ function: functionName });
    for (const [id, path] of [['c', 'bin/7'], ['b', 'bin/7'], ['a', 'bin/6']]) {
        params.append('open_build', JSON.stringify([id, '', path]));
    }
    params.append('open_build', '["b", "", "bin/7"]');
    const rows = Array.from({ length: 7 }, (_, index) => ({
        Key: { BinaryPath: `bin/${index + 1}`, BuildID: 'a' }, Metrics: { SelfCPU: 40 - 5 * index, CumulativeCPU: 50 },
    }));
    rows.push(...['b', 'c'].map((BuildID, i) => ({ Key: { BinaryPath: 'bin/7', BuildID }, Metrics: { SelfCPU: 2 - i, CumulativeCPU: 3 } })));
    setup(rows, { url: `/cluster-top?${params}`, buildsPerPage: 1 });
    await screen.findByRole('button', { name: 'bin/7 · c' });
    await screen.findByRole('button', { name: 'bin/7 · b' });
    await screen.findByRole('button', { name: 'bin/6 · a' });
    const order = () => screen.getAllByRole('button', { name: /^bin\// }).map(button => button.getAttribute('aria-label'));
    expect(order().slice(5)).toEqual(['bin/6 · a', 'bin/7 · a', 'bin/7 · b', 'bin/7 · c']);
    await userEvent.click(screen.getByRole('button', { name: 'Load more binaries' }));
    await userEvent.click(screen.getByRole('button', { name: 'Load more builds for bin/7' }));
    expect(order().slice(5)).toEqual(['bin/6 · a', 'bin/7 · a', 'bin/7 · b', 'bin/7 · c']);
});

it('marks only file-only rows as unresolved and keeps their CPU in the totals', async () => {
    setup([{ Key: { BinaryPath: 'bin/app' }, Metrics: { SelfCPU: 4, CumulativeCPU: 8 } }], { sourceRows: [
        { Key: { Filename: 'src/codec.cc', SourceLine: 128 }, Metrics: { SelfCPU: 2, CumulativeCPU: 4 } },
        { Key: { Filename: 'src/codec.cc' }, Metrics: { SelfCPU: 1, CumulativeCPU: 2 } },
        { Key: {}, Metrics: { SelfCPU: 1, CumulativeCPU: 2 } },
    ] });
    await userEvent.click(await screen.findByRole('button', { name: 'bin/app' }));
    const hint = await screen.findByRole('button', { name: '(unresolved line)' });
    const row = within(hint.closest('tr')!);
    row.getByText('src/codec.cc');
    row.getAllByText('1 (25.00%)');
    screen.getByText('src/codec.cc:128');
    await userEvent.hover(hint);
    await screen.findByText(/CPU totals include these samples/);
});

it('uses the complete live source response when the build has grown since the parent was loaded', async () => {
    setup([{ Key: { BinaryPath: 'bin/app', BuildID: 'a' }, Metrics: { SelfCPU: 1, CumulativeCPU: 1 } }],
        { status: ClusterTopGenerationStatus.IN_PROGRESS, sourceRows: [
            { Key: { Filename: 'src/codec.cc', SourceLine: 128 }, Metrics: { SelfCPU: 2, CumulativeCPU: 4 } },
        ] });
    await userEvent.click(await screen.findByRole('button', { name: 'bin/app · a' }));
    const lines = within(await screen.findByRole('table', { name: 'Source lines' }));
    await lines.findAllByText('2 (100.00%)');
    expect(lines.getAllByText('4 (100.00%)').length).toBeGreaterThan(0);
});

it.each(['retry', 'pagination'])('recovers missing function totals via %s', async mode => {
    const options = { failTotals: true };
    const rows = Array.from({ length: 6 }, (_, index) => ({
        Key: { BinaryPath: `bin/${index}`, BuildID: 'a' }, Metrics: { SelfCPU: index ? 1 : 5, CumulativeCPU: 2 },
    }));
    const request = setup(rows, options);
    const retry = await screen.findByRole('button', { name: 'Retry' }, { timeout: 3500 });
    const first = screen.getByRole('button', { name: 'bin/0 · a' });
    expect(within(first.closest('tr')!).getByText('5')).toBeTruthy();
    expect(request.mock.calls.filter(([q]) => q.GroupBy.includes(ClusterTopDimension.Function))).toHaveLength(2);
    if (mode === 'retry') {
        options.failTotals = false;
        await userEvent.click(retry);
    } else {
        await userEvent.click(screen.getByRole('button', { name: 'Load more binaries' }));
    }
    await within(first.closest('tr')!).findAllByText('5 (50.00%)');
    expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull();
});

it('scales a partial build page against the full function and keeps help separate from sorting', async () => {
    const user = userEvent.setup();
    const request = setup([{ Key: { BuildID: 'a' }, Metrics: { SelfCPU: 2, CumulativeCPU: 9 } }], { partialBinaries: true });
    const table = within(await screen.findByRole('table', { name: 'Builds' }));
    expect((await table.findAllByText('2 (20.00%)')).length).toBeGreaterThan(0);
    expect(table.getAllByText('9 (45.00%)').length).toBeGreaterThan(0);
    expect(request.mock.calls.filter(([q]) => q.GroupBy.includes(ClusterTopDimension.Function))).toHaveLength(1);
    const help = table.getByRole('button', { name: '100% = all Self CPU for this function' });
    help.focus();
    await user.keyboard('{Enter}');
    await screen.findByText('100% = all Self CPU for this function (10 cores)');
    expect(request).toHaveBeenCalledTimes(3);
});

it('keeps CPU visible without offering expansion for a build without source positions', async () => {
    const request = setup([{ Key: { BinaryPath: 'bin/stripped' }, HasSourceLines: false, Metrics: { SelfCPU: 2, CumulativeCPU: 3 } }]);
    await screen.findByText('No source line data for this function in the selected generation.');
    await screen.findByText('Unknown build');
    expect(screen.getByText('bin/stripped')).toBeTruthy();
    expect(screen.getAllByText('2 (100.00%)').length).toBeGreaterThan(0);
    expect(screen.queryByRole('button', { name: 'bin/stripped' })).toBeNull();
    expect(request).toHaveBeenCalledTimes(2);
});

it.each([true, false])('uses the entire function to decide availability on a partial page (%s)', async (hasLines) => {
    const request = setup([{ Key: { BinaryPath: 'bin/stripped' }, HasSourceLines: false, Metrics: { SelfCPU: 1, CumulativeCPU: 1 } }], { partialBinaries: true, functionHasLines: hasLines });
    await screen.findByText('bin/stripped');
    if (hasLines) {
        expect(screen.queryByText(/No source line data/)).toBeNull();
    } else {
        await screen.findByText('No source line data for this function in the selected generation.');
    }
    expect(screen.queryByRole('button', { name: 'bin/stripped' })).toBeNull();
    expect(request.mock.calls.some(([q]) => q.GroupBy.includes(ClusterTopDimension.SourceLine))).toBe(false);
});

it('offers expansion only on the located build of a mixed function', async () => {
    setup([{ Key: { BinaryPath: 'bin/one' }, HasSourceLines: false, Metrics: { SelfCPU: 1, CumulativeCPU: 1 } }, { Key: { BinaryPath: 'bin/two' }, HasSourceLines: true, Metrics: { SelfCPU: 1, CumulativeCPU: 1 } }]);
    const toggle = await screen.findByRole('button', { name: 'bin/two' });
    expect(screen.queryByRole('button', { name: 'bin/one' })).toBeNull();
    expect(screen.queryByText(/No source line data/)).toBeNull();
    await userEvent.click(toggle);
    await screen.findByText('src/codec.cc:128');
});

it('ignores a stale build link when the complete generation has only a different build', async () => {
    const params = new URLSearchParams({ function: functionName, view: 'builds' });
    params.set('open_build', JSON.stringify(['old', 'old-revision', 'bin/old']));
    const request = setup([{ Key: { BuildID: 'new', BinaryPath: 'bin/new' }, HasSourceLines: true, Metrics: undefined }], { url: `/cluster-top?${params}` });
    await screen.findByRole('button', { name: 'bin/new · new' });
    expect(screen.queryByText('bin/old')).toBeNull();
    expect(request.mock.calls.some(([query]) => query.GroupBy.includes(ClusterTopDimension.SourceLine))).toBe(false);
});

it.each([
    { minutes: 90, selfHours: 0.6, totalHours: 1.2 },
    { minutes: 30, selfHours: 0.2, totalHours: 0.4 },
])('shows fractional service cores for a $minutes-minute interval', async ({ minutes, selfHours, totalHours }) => {
    const from = Date.UTC(2026, 0, 1);
    const interval = { ...generation, From: new Date(from).toISOString(), To: new Date(from + minutes * 60_000).toISOString() };
    jest.spyOn(apiClient, 'getServiceTop').mockResolvedValue({
        data: { Instances: [{ Name: 'svc', Count: { Self: selfHours, Cumulative: totalHours, SelfPct: 100, CumulativePct: 50 } }], HasMore: false },
        status: 200, statusText: 'OK', headers: {}, config: { headers: new AxiosHeaders() },
    });
    renderWithRouter(<QueryClientProvider client={new QueryClient()}>
        <ClusterTopFunctionDetails functionName={functionName} generation={interval}/>
    </QueryClientProvider>, ['/cluster-top?view=services']);
    await screen.findByText('svc');
    expect(screen.getAllByText(`${new Intl.NumberFormat().format(0.4)} (100.00%)`).length).toBeGreaterThan(0);
    expect(screen.getAllByText(`${new Intl.NumberFormat().format(0.8)} (50.00%)`).length).toBeGreaterThan(0);
});
