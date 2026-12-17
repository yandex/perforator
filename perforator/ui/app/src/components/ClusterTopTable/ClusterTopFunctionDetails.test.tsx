import { AxiosHeaders } from 'axios';
import { useLocation } from 'react-router-dom';

import { afterEach, expect, it, jest } from '@jest/globals';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { uiFactory } from 'src/factory';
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
    functionName?: string;
    url?: string;
    partialBinaries?: boolean;
    functionHasLines?: boolean;
    buildsPerPage?: number;
    status?: ClusterTopGenerationStatus;
    failTotals?: boolean;
    sourceRows?: ClusterTopQueryRow[];
    sourceRowsPerPage?: number;
}

function setup(builds: ClusterTopQueryRow[], options: SetupOptions = {}) {
    const { url = defaultUrl, partialBinaries, functionHasLines, buildsPerPage = 100 } = options;
    const currentGeneration = { ...generation, GenerationStatus: options.status ?? generation.GenerationStatus };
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
            const limit = Number(params.Pagination?.Limit);
            const pageSize = options.sourceRowsPerPage ?? limit;
            const offset = Number(params.Pagination?.Offset) / limit * pageSize;
            const end = offset + pageSize;
            rows = options.sourceRows.slice(offset, end);
            hasMore = end < options.sourceRows.length;
        } else {
            const line = params.Pagination?.Offset === '0' ? 128 : 129;
            rows = [sample('src/codec.cc', line, build === 'a' ? 2 : 3, 4)];
            hasMore = line === 128;
        }
        return {
            data: { Generation: currentGeneration, Rows: rows, HasMore: hasMore },
            status: 200, statusText: 'OK', headers: {}, config: { headers: new AxiosHeaders() },
        };
    });
    renderWithRouter(
        <QueryClientProvider client={new QueryClient()}>
            <ClusterTopFunctionDetails functionName={options.functionName ?? functionName} generation={currentGeneration}/>
            <Location/>
        </QueryClientProvider>,
        [url],
    );
    return request;
}

afterEach(() => { jest.restoreAllMocks(); });

function sample(Filename: string, SourceLine: number, SelfCPU = 1, CumulativeCPU = SelfCPU) {
    return { Key: { Filename, SourceLine }, Metrics: { SelfCPU, CumulativeCPU } };
}

async function openSource(sourceRows: ClusterTopQueryRow[], options?: SetupOptions) {
    setup([{ Key: { BinaryPath: 'bin/app', CommitID: 'r42' }, Metrics: undefined }], { ...options, sourceRows });
    await userEvent.click(await screen.findByRole('button', { name: 'bin/app · r42' }));
}

function mockSource(file: string, lines: string[], url = 'https://example.org/code') {
    return jest.spyOn(uiFactory(), 'useSourcePreviews').mockReturnValue(new Map([[file, {
        renderLink: (label: string, line?: number) => <a href={line ? url + '#L' + line : url}>{label}</a>,
        source: { lines, href: (line?: number) => line ? url + '&line=' + line : url },
    }]]));
}

function lineHeat() {
    return screen.getAllByRole('code').map(node => parseFloat(node.parentElement!.style.getPropertyValue('--heat')));
}

it('distinguishes small samples from zero CPU and unsampled context', async () => {
    mockSource('a.cc', ['busy();', 'rare();', 'idle();', '// context']);
    await openSource([sample('a.cc', 1, 1), sample('a.cc', 2, 0.001), sample('a.cc', 3, 0)]);
    await screen.findByText('busy();');
    expect(lineHeat()).toEqual([50, expect.closeTo(10.58), 0, 0]);
});

it('shows source order, switches CPU highlights and keeps unresolved samples in the build totals', async () => {
    const user = userEvent.setup();
    const filename = 'src/codec.cc';
    const lines = ['void run() {', '  a();', '  // context', '  b();', '}'];
    const url = 'https://example.org/code?rev=r42';
    const preview = mockSource(filename, lines, url);
    await openSource([sample(filename, 4, 6), sample(filename, 2, 3, 12), sample(filename, 0, 1, 2)]);
    await screen.findByText('a();');
    expect(preview).toHaveBeenCalledWith(new Map([[filename, 4]]), 'r42');
    expect(screen.getAllByRole('code').map(node => node.textContent)).toEqual(lines);
    const a = screen.getByText('a();').parentElement!;
    const b = screen.getByText('b();').parentElement!;
    expect(screen.getAllByRole('code').every(code => !code.closest('a,button'))).toBe(true);
    expect(screen.getByRole('link', { name: filename }).getAttribute('href')).toBe(url);
    expect(lineHeat()).toEqual([0, expect.closeTo(40.50), 0, 50, 0]);
    within(b).getByText('60.00%');
    screen.getByText('(unresolved line)', { exact: false });
    await user.click(screen.getByText('Total', { selector: 'label *' }));
    expect(screen.getByRole('link', { name: filename }).getAttribute('href')).toBe(url);
    expect(lineHeat()).toEqual([0, 50, 0, expect.closeTo(40.50), 0]);
    within(a).getByText('60.00%');
    within(b).getByText('30.00%');
});

it('links the file heading to the function definition when it is known', async () => {
    const url = 'https://example.org/code?rev=r42';
    const lines = ['// header', 'void run() {', '  a();', '}'];
    mockSource('src/codec.cc', lines, url);
    await openSource([sample('src/codec.cc', 3)], { functionName: 'codec::run()' });
    expect((await screen.findByRole('link', { name: 'src/codec.cc' })).getAttribute('href')).toBe(url + '&line=2');
    const number = screen.getByRole('link', { name: '3' });
    expect(number.getAttribute('href')).toBe(url + '&line=3');
    expect(number.getAttribute('target')).toBe('_blank');
    expect(number.draggable).toBe(false);
    expect(fireEvent.click(number, { detail: 1 })).toBe(false);
    expect(fireEvent.click(number, { detail: 1, metaKey: true })).toBe(true);
    expect(fireEvent.click(number, { detail: 1, ctrlKey: true })).toBe(true);
});

it('expands context at both file edges and inside gaps without changing samples', async () => {
    const lines = Array.from({ length: 95 }, (_, i) => 'statement ' + (i + 1));
    mockSource('a.cc', lines);
    await openSource([sample('a.cc', 25), sample('a.cc', 80, 3)]);
    const user = userEvent.setup();
    const click = async (name: string) => user.click(await screen.findByRole('button', { name }));
    const visible = () => screen.getAllByRole('code').map(node => node.textContent);
    expect(visible()).toEqual([...lines.slice(20, 29), ...lines.slice(75, 84)]);
    await click('Show 11 lines below');
    await user.click(screen.getAllByRole('button', { name: 'Show 20 lines above' })[0]);
    expect(visible()).toEqual([...lines.slice(0, 29), ...lines.slice(75)]);
    await click('Show 20 lines below');
    await click('Show 20 lines above');
    await click('Show lines 50–55');
    expect(visible()).toEqual(lines);
    await user.click(screen.getByText('Total', { selector: 'label *' }));
    expect(visible()).toEqual(lines);
    expect(screen.getAllByText(/%$/, { selector: 'strong' }).map(el => el.textContent)).toEqual(['25.00%', '75.00%']);
    await click('Collapse context');
    expect(visible()).toEqual([...lines.slice(20, 29), ...lines.slice(75, 84)]);
    expect(screen.queryByRole('button', { name: 'Collapse context' })).toBeNull();
});

it('keeps the definition link when expanding beyond a known function', async () => {
    mockSource('a.cc', ['before', 'void run() {', '  a();', '}', 'after']);
    await openSource([sample('a.cc', 3)], { functionName: 'run()' });
    await userEvent.click(await screen.findByRole('button', { name: 'Show line 1' }));
    await userEvent.click(screen.getByRole('button', { name: 'Show line 5' }));
    expect(screen.getAllByRole('code')).toHaveLength(5);
    expect(screen.getByRole('link', { name: 'a.cc' }).getAttribute('href')).toContain('&line=2');
    expect(screen.getByRole('link', { name: '5' }).getAttribute('href')).toContain('&line=5');
});

it('keeps one ranked fallback table for out-of-range and missing files', async () => {
    mockSource('short.cc', ['unrelated']);
    await openSource([sample('short.cc', 10, 9), sample('missing.cc', 10, 8), sample('short.cc', 11)]);
    const table = await screen.findByRole('table', { name: 'Source lines' });
    expect([...table.querySelectorAll('tbody td:first-child')].map(td => td.textContent))
        .toEqual(['short.cc:10', 'missing.cc:10', 'short.cc:11']);
    expect(within(table).getAllByRole('link').map(a => a.getAttribute('href')))
        .toEqual(['https://example.org/code#L10', 'https://example.org/code#L11']);
    expect(screen.queryByText('unrelated')).toBeNull();
});

it('keeps the public UI offline for source files even with a revision', async () => {
    const original = globalThis.fetch;
    const fetchFile = jest.fn<typeof fetch>();
    globalThis.fetch = fetchFile;
    try {
        const previews = jest.spyOn(uiFactory(), 'useSourcePreviews');
        await openSource([sample('src/codec.cc', 1)]);
        await screen.findByText('src/codec.cc:1');
        expect(screen.queryByRole('link')).toBeNull();
        expect(previews.mock.results.at(-1)?.value).toEqual(new Map());
        expect(fetchFile).not.toHaveBeenCalled();
    } finally {
        globalThis.fetch = original;
    }
});

it('keeps cores but hides shares when live metrics change between disjoint pages', async () => {
    const sourceRows = [sample('a.cc', 1, 8), sample('a.cc', 2, 2)];
    const request = setup([{ Key: { BinaryPath: 'bin/app', BuildID: 'a' }, Metrics: { SelfCPU: 10, CumulativeCPU: 10 } }], {
        status: ClusterTopGenerationStatus.IN_PROGRESS, sourceRows, sourceRowsPerPage: 1,
    });
    const toggle = await screen.findByRole('button', { name: 'bin/app · a' });
    const load = request.getMockImplementation()!;
    request.mockImplementationOnce(load).mockRejectedValueOnce(new Error('HTTP 503'));
    await userEvent.click(toggle);
    await screen.findByText(/Couldn’t load all line metrics/);
    const table = await screen.findByRole('table', { name: 'Source lines' });
    expect(table.textContent).not.toContain('%');

    sourceRows[0] = sample('a.cc', 1, 16);
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    await within(table).findByText('a.cc:2');
    expect(within(table).getAllByText('8')).toHaveLength(2);
    expect(within(table).getAllByText('2')).toHaveLength(2);
    expect(table.textContent).not.toContain('%');
    expect(screen.queryByText(/Source ranking changed/)).toBeNull();
});

it('keeps live shares hidden even after a retry resolves an overlap', async () => {
    const sourceRows = [sample('a.cc', 1), sample('a.cc', 1)];
    mockSource('a.cc', ['first', 'second']);
    await openSource(sourceRows, { status: ClusterTopGenerationStatus.IN_PROGRESS, sourceRowsPerPage: 1 });
    await screen.findByText(/Source ranking changed/);
    expect(screen.getAllByText('—', { selector: 'strong' })).toHaveLength(1);
    sourceRows[1] = sample('a.cc', 2);
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    await waitFor(() => expect(screen.getAllByText('—', { selector: 'strong' })).toHaveLength(2));
    expect(lineHeat()).toEqual([50, 50]);
    expect(screen.queryByText(/Source ranking changed/)).toBeNull();
});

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
        await group.findByText('src/codec.cc:129');
        expect(group.getByText('src/codec.cc:128').closest('a')).toBeNull();
        for (const line of [128, 129]) {
            const row = group.getByText('src/codec.cc:' + line).closest('tr')!;
            within(row).getAllByText(id === 'a' ? '2 (50.00%)' : '3 (50.00%)');
        }
        const filters = [exactFunction, { String: { Field: 'BuildID', Exact: id } },
            { String: { Field: 'CommitID', Exact: id + '123' } }, { String: { Field: 'BinaryPath', Exact: 'bin/codec' } }];
        expect(group.queryByRole('button', { name: 'Load more' })).toBeNull();
        expect(request.mock.lastCall?.[0]).toMatchObject({ Query: { Generation: 212, Filters: filters },
            GroupBy: ['Filename', 'SourceLine'], Pagination: { Limit: '1000', Offset: '1000' } });
    }
    await user.click(screen.getByRole('button', { name: 'Back to top functions' }));
    expect(screen.getByLabelText('URL').textContent).toBe('?generation=212&query=codec');
});

it('keeps loaded lines on failure and resumes at the failed page on retry', async () => {
    const request = setup([{ Key: { BinaryPath: 'bin/app', BuildID: 'a' }, Metrics: { SelfCPU: 10, CumulativeCPU: 20 } }], {
        sourceRows: [sample('a.cc', 1, 6), sample('a.cc', 2, 3), sample('a.cc', 3, 1, 11)], sourceRowsPerPage: 1,
    });
    const toggle = await screen.findByRole('button', { name: 'bin/app · a' });
    const load = request.getMockImplementation()!;
    request.mockImplementationOnce(load).mockRejectedValueOnce(new Error('HTTP 503'));
    await userEvent.click(toggle);
    await screen.findByText(/Couldn’t load all line metrics/);
    within(screen.getByText('a.cc:1').closest('tr')!).getAllByText('6 (60.00%)');
    expect(screen.queryByText('a.cc:2')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    await screen.findByText('a.cc:3');
    screen.getByText('a.cc:2');
    expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull();
    expect(request.mock.calls.filter(([q]) => q.GroupBy.includes(ClusterTopDimension.SourceLine))
        .map(([q]) => q.Pagination?.Offset)).toEqual(['0', '1000', '1000', '2000']);
});

it('stops loading line metrics when the build is collapsed', async () => {
    const request = setup([{ Key: { BinaryPath: 'bin/app', BuildID: 'a' }, Metrics: { SelfCPU: 10, CumulativeCPU: 20 } }]);
    const toggle = await screen.findByRole('button', { name: 'bin/app · a' });
    const load = request.getMockImplementation()!;
    request.mockImplementationOnce(load).mockImplementationOnce(() => new Promise(() => {}));
    await userEvent.click(toggle);
    await waitFor(() => expect(request.mock.lastCall?.[0].Pagination?.Offset).toBe('1000'));
    const signal = request.mock.lastCall?.[1]?.signal;
    expect(signal?.aborted).toBe(false);
    await userEvent.click(toggle);
    expect(signal?.aborted).toBe(true);
});

it('stops at the API offset limit and warns about incomplete line metrics', async () => {
    await openSource(Array.from({ length: 12 }, (_, i) => sample('a.cc', i + 1)), { sourceRowsPerPage: 1 });
    await screen.findByText(/Result limit reached/);
    screen.getByText('a.cc:11');
    expect(screen.queryByText('a.cc:12')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Load more' })).toBeNull();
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
