import type { ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';

import { useQuery } from '@tanstack/react-query';

import { ArrowLeft, ChevronDown, ChevronRight, CircleQuestion, Flame } from '@gravity-ui/icons';
import { Alert, Button, ClipboardButton, HelpMark, Icon, Loader, Popover, SegmentedRadioGroup, Tooltip } from '@gravity-ui/uikit';

import { ErrorPanel } from 'src/components/ErrorPanel/ErrorPanel';
import { routes } from 'src/const/routes';
import { uiFactory } from 'src/factory';
import type { SourcePreview } from 'src/factory/UIFactory';
import type { ClusterTopQueryMetrics, ClusterTopQueryRow } from 'src/generated/perforator/proto/perforator/perforator';
import { ClusterTopMetric } from 'src/generated/perforator/proto/perforator/perforator';
import { apiClient } from 'src/utils/api';

import { CopyableId } from './CopyableId';
import { CoreProgress } from './CoreProgress';
import { type DetailsProps, useRankedRows, useSourceLines, useTotals } from './functionQueries';
import { type Build, buildKey, type FunctionView, readFunctionView, writeFunctionView } from './functionView';
import i18n from './i18n';
import { clusterTopServicesQueryKeys, getGenerationCachePolicy } from './queries';
import { SourceHeatmap } from './SourceHeatmap';
import { countHoursInterval, mapCount } from './utils';

import './ClusterTopFunctionDetails.css';


const formatCores = new Intl.NumberFormat(undefined, { maximumSignificantDigits: 4 });
const metricColumns = [
    { metric: ClusterTopMetric.SelfCPU, label: 'selfCores' },
    { metric: ClusterTopMetric.CumulativeCPU, label: 'totalCores' },
] as const;

interface ViewProps {
    view: FunctionView;
    onChange: (view: FunctionView) => void;
}

function TotalsWarning({ failure, overlap }: Pick<ReturnType<typeof useTotals>, 'failure'> & {
    overlap?: ReturnType<typeof useSourceLines>['result'];
}) {
    const query = overlap ?? failure;
    return query && <Alert theme="warning" layout="horizontal" align="center" style={{ width: '100%' }}
        message={i18n(overlap ? 'sourceChanged' : 'totalsUnavailable')}
        actions={<Button view="outlined" loading={query.isFetching} onClick={() => query.refetch()}>{i18n('retry')}</Button>}/>;
}

function QueryStatus({ result, linking, linkedError, moreLabel }: {
    result: ReturnType<typeof useRankedRows>['result']; linking?: boolean; linkedError?: Error | null; moreLabel: string;
}) {
    if (result.isPending) {
        return <Loader/>;
    }
    return <>
        {linking && <Loader/>}
        {linkedError && <ErrorPanel message={linkedError.message}/>}
        {result.error && <ErrorPanel message={result.error.message}/>}
        {result.hasNextPage && <Button loading={result.isFetchingNextPage} onClick={() => result.fetchNextPage()}>{moreLabel}</Button>}
        {!result.hasNextPage && result.data?.pages.at(-1)?.HasMore && <span>{i18n('limitReached')}</span>}
    </>;
}

type MetricScope = 'function' | 'build';
function MetricHelp({ cumulative, scope, value }: { cumulative: boolean; scope: MetricScope; value?: number }) {
    const message = i18n(cumulative ? `${scope}TotalBase` : `${scope}SelfBase`);
    return <HelpMark aria-label={message}>{message}{value !== undefined && ` (${formatCores.format(value)} cores)`}</HelpMark>;
}

interface BreakdownTableProps {
    name: string;
    itemHeading: string;
    scope: MetricScope;
    totals?: Partial<ClusterTopQueryMetrics> | null;
    busy?: boolean;
    children: ReactNode;
}

function BreakdownTable({ name, itemHeading, scope, totals, busy, children }: BreakdownTableProps) {
    return <table className="cluster-top-details__table" aria-label={name} aria-busy={busy}>
        <colgroup><col/><col className="cluster-top-details__metric-col"/><col className="cluster-top-details__metric-col"/></colgroup>
        <thead><tr>
            <th scope="col">{itemHeading}</th>
            {metricColumns.map(({ metric, label }) => <th key={metric} scope="col" aria-label={i18n(label).trim()}>
                <span className="cluster-top-details__metric-heading">{i18n(label)}
                    {scope === 'build' && !totals ? <HelpMark>{i18n('sourceSharesUnavailable')}</HelpMark> :
                        <MetricHelp cumulative={metric === ClusterTopMetric.CumulativeCPU} scope={scope} value={totals?.[metric]}/>}
                </span>
            </th>)}
        </tr></thead>
        {children}
    </table>;
}

function MetricCell({ cores, percent, cumulative }: { cores: number; percent?: number; cumulative?: boolean }) {
    const value = Number.isInteger(cores) ? String(cores) : formatCores.format(cores);
    return <td>{percent === undefined ? value : <CoreProgress cumulative={cumulative} value={percent}
        text={`${value} (${percent.toFixed(2)}%)`}/>}</td>;
}

function MetricCells({ row, totals }: { row: ClusterTopQueryRow; totals?: ClusterTopQueryMetrics | null }) {
    return <>{metricColumns.map(({ metric }) => {
        const value = row.Metrics?.[metric] ?? 0;
        const base = totals?.[metric];
        return <MetricCell key={metric} cores={value} percent={base && value <= base ? 100 * value / base : undefined}
            cumulative={metric === ClusterTopMetric.CumulativeCPU}/>;
    })}</>;
}

function SourceTable({ rows, totals, busy, previews }: {
    rows: ClusterTopQueryRow[]; totals?: ClusterTopQueryMetrics; busy: boolean; previews: Map<string, SourcePreview>;
}) {
    return <BreakdownTable name={i18n('sourceLines')} itemHeading={i18n('sourceLocation')} scope="build" totals={totals} busy={busy}>
        <tbody>{rows.map(row => {
            const { Filename: file = '', SourceLine: line } = row.Key ?? {};
            const label = (file || '—') + (line ? ':' + line : '');
            const preview = previews.get(file);
            return <tr key={JSON.stringify([file, line])}>
                <td>
                    <span>{preview ? preview.renderLink(label, line) : label}</span>
                    {file && !line && <Popover content={<div className="cluster-top-details__line-help">{i18n('unresolvedLineHelp')}</div>}>
                        <button type="button" className="cluster-top-details__unresolved">
                            <span>{i18n('unresolvedLine')}</span>
                            <Icon data={CircleQuestion} size={14}/>
                        </button>
                    </Popover>}
                </td>
                <MetricCells row={row} totals={totals}/>
            </tr>;
        })}</tbody>
    </BreakdownTable>;
}

function SourceStatus({ result, more }: ReturnType<typeof useSourceLines>) {
    if (result.isError) {
        return <Alert theme="warning" layout="horizontal" align="center" style={{ width: '100%' }}
            message={i18n(result.data ? 'sourceIncomplete' : 'sourceFailed')}
            actions={<Button view="outlined" loading={result.isFetching}
                onClick={() => result.isFetchNextPageError ? result.fetchNextPage() : result.refetch()}>{i18n('retry')}</Button>}/>;
    }
    if (result.isPending || result.hasNextPage) {
        return <Loader/>;
    }
    return more ? <Alert theme="warning" message={i18n('sourceLimit')}/> : null;
}

function BuildSourceLines({ build, parent, ...scope }: DetailsProps & { build: Build; parent?: ClusterTopQueryMetrics }) {
    const page = useSourceLines(scope, build);
    const { result, rows, more, overlap, files, peaks } = page;
    const { totals, failure, hasSourceLines } = useTotals(scope.generation, page, parent);
    const lastLines = new Map(Array.from(files, ([file, samples]) => [file, file ? Math.max(0, ...samples.keys()) : 0]));
    const previews = uiFactory().useSourcePreviews(lastLines, build.CommitID ?? '');
    const unavailable = hasSourceLines === false || (result.isSuccess && !more && ![...lastLines.values()].some(Boolean));
    const maps = new Map<string, ReactNode>();
    for (const [filename, last] of lastLines) {
        const source = previews.get(filename)?.source;
        if (source && last > 0 && last <= source.lines.length) {
            maps.set(filename, <SourceHeatmap key={filename} filename={filename} samples={files.get(filename)!}
                {...source} functionName={scope.functionName} peaks={peaks} totals={totals}/>);
        }
    }
    const fallback = rows.filter(row => !maps.has(row.Key?.Filename ?? ''));
    return <>
        {unavailable ? <span>{i18n('noSourceLines')}</span> : <div className="cluster-top-details__lines">
            <TotalsWarning failure={failure} overlap={overlap ? result : undefined}/>
            {!build.BuildID && <span>{i18n('unknownBuildHint')}</span>}
            <SourceStatus {...page}/>
            {[...maps.values()]}
            {fallback.length > 0 && <SourceTable rows={fallback} totals={totals} busy={result.isFetching} previews={previews}/>}
        </div>}
    </>;
}

function BuildRow({ row, totals, view, onChange, ...scope }: DetailsProps & ViewProps & {
    row: ClusterTopQueryRow; totals?: ClusterTopQueryMetrics;
}) {
    const build = row.Key ?? {};
    const path = build.BinaryPath || i18n('unknownBinary');
    const key = buildKey(build);
    const openBuilds = view.openBuilds ?? [];
    const open = row.HasSourceLines !== false && openBuilds.some(item => buildKey(item) === key);
    const toggle = () => onChange({ ...view,
        openBuilds: open ? openBuilds.filter(item => buildKey(item) !== key) : [...openBuilds, build],
    });
    return <tbody>
        <tr><td>
            {row.HasSourceLines === false ? <span className="cluster-top-details__static-build">{path}</span> :
                <button type="button" className="cluster-top-details__toggle" aria-expanded={open} onClick={toggle}
                    aria-label={[path, build.BuildID, build.CommitID].filter(Boolean).join(' · ')}>
                    <Icon data={open ? ChevronDown : ChevronRight} size={16}/> {path}
                </button>}
            <div className="cluster-top-details__metadata">
                <span>{build.BuildID ? <>{i18n('buildId')} <CopyableId value={build.BuildID}/></> : i18n('unknownBuild')}</span>
                {build.CommitID && <span>{i18n('commit')} {uiFactory().renderBuildCommit(build.CommitID)}</span>}
            </div>
        </td><MetricCells row={row} totals={totals}/></tr>
        {open && <tr><td className="cluster-top-details__panel" colSpan={3}>
            <BuildSourceLines {...scope} build={build} parent={row.Metrics}/>
        </td></tr>}
    </tbody>;
}

function BinaryBuilds({ path, totals, ...props }: DetailsProps & ViewProps & { path: string; totals?: ClusterTopQueryMetrics }) {
    const page = useRankedRows(props, path);
    const { result, rows, more } = page;
    const name = path || i18n('unknownBinary');
    return <>
        {rows.map(row => <BuildRow key={buildKey(row.Key ?? {})} row={row} totals={totals} {...props}/>)}
        {(result.isPending || result.error || more) && <tbody><tr><td colSpan={3}>
            {(result.isPending || result.error) && <span>{name} </span>}
            <QueryStatus {...page} moreLabel={i18n('loadMoreBuilds', { path: name })}/>
        </td></tr></tbody>}
    </>;
}

function Builds(props: DetailsProps & ViewProps) {
    const page = useRankedRows(props);
    const { result, rows, more } = page;
    const { totals, failure, hasSourceLines } = useTotals(props.generation, page);
    const noSourceLines = hasSourceLines === false || (rows.length > 0 && !more && rows.every(row => row.HasSourceLines === false));
    return <>
        <TotalsWarning failure={failure}/>
        {noSourceLines && <span>{i18n('noFunctionSourceLines')}</span>}
        <BreakdownTable name={i18n('builds')} itemHeading={i18n('binaryPath')} scope="function" totals={totals} busy={result.isFetching}>
            {rows.map(({ Key }) => <BinaryBuilds key={Key?.BinaryPath ?? ''} path={Key?.BinaryPath ?? ''} totals={totals} {...props}/>)}
        </BreakdownTable>
        {result.isSuccess && !rows.length && <span>{i18n('noMatches')}</span>}
        <QueryStatus {...page} moreLabel={i18n('loadMoreBinaries')}/>
    </>;
}

function Services({ generation, functionName, orderBy }: DetailsProps & { orderBy: string }) {
    const { data, isPending, error } = useQuery({
        queryKey: clusterTopServicesQueryKeys(generation.ID, orderBy, functionName),
        queryFn: () => apiClient.getServiceTop({ Generation: generation.ID, OrderBy: orderBy, FunctionPattern: functionName }),
        ...getGenerationCachePolicy(generation.GenerationStatus),
    });
    if (isPending) {
        return <Loader/>;
    }
    if (error) {
        return <ErrorPanel message={error.message}/>;
    }
    const rows = data.data.Instances ?? [];
    const hours = countHoursInterval(generation);
    function serviceBase(value: 'Self' | 'Cumulative', percent: 'SelfPct' | 'CumulativePct') {
        const sample = rows.find(row => (row.Count?.[percent] ?? 0) > 0)?.Count;
        return sample && hours > 0 ? (sample[value] / hours) * 100 / sample[percent] : undefined;
    }
    const totals = { SelfCPU: serviceBase('Self', 'SelfPct'), CumulativeCPU: serviceBase('Cumulative', 'CumulativePct') };
    return <>
        <BreakdownTable name={i18n('services')} itemHeading={i18n('service')} scope="function" totals={totals}>
            <tbody>{rows.map(entry => {
                const service = entry.Name;
                const count = mapCount(entry.Count, hours);
                const query = new URLSearchParams({ service });
                if (generation.From && generation.To) {
                    query.set('from', generation.From);
                    query.set('to', generation.To);
                }
                if (!functionName.includes('UNKNOWN')) {
                    query.set('flamegraphQuery', functionName);
                    query.set('exactMatch', 'true');
                    query.set('keepOnlyFound', 'true');
                }
                return <tr key={service}>
                    <td><span className="cluster-top-details__service">{service} <ClipboardButton size="xs" text={service}/>
                        <Tooltip content={i18n('buildFlamegraph')}><Button size="xs" view="flat" href={`${routes.build}?${query}`}
                            target="_blank" aria-label={i18n('buildFlamegraph')} onClick={() => uiFactory().reachGoal('FLAME_FROM_CLUSTER_TOP')}>
                            <Icon data={Flame} className="cluster-top-table__icon_flamegraph"/>
                        </Button></Tooltip>
                    </span></td>
                    {hours > 0 ? <>
                        <MetricCell cores={count.Self} percent={count.SelfPctValue}/>
                        <MetricCell cumulative cores={count.Cumulative} percent={count.CumulativePctValue}/>
                    </> : <><td>—</td><td>—</td></>}
                </tr>;
            })}</tbody>
        </BreakdownTable>
        {!rows.length && <span>{i18n('noMatches')}</span>}
    </>;
}

export function FunctionBreakdown({ view, onChange, orderBy = 'self_time', ...scope }: DetailsProps & ViewProps & { orderBy?: string }) {
    return <div className="cluster-top-details">
        <SegmentedRadioGroup value={view.tab} onUpdate={tab => onChange({ ...view, tab: tab === 'services' ? 'services' : 'builds' })}>
            <SegmentedRadioGroup.Option value="services">{i18n('services')}</SegmentedRadioGroup.Option>
            <SegmentedRadioGroup.Option value="builds">{i18n('buildsAndSourceLines')}</SegmentedRadioGroup.Option>
        </SegmentedRadioGroup>
        {view.tab === 'services' ? <Services {...scope} orderBy={orderBy}/> : <Builds {...scope} view={view} onChange={onChange}/>}
    </div>;
}

export function ClusterTopFunctionDetails(scope: DetailsProps) {
    const [params, setParams] = useSearchParams();
    const close = () => {
        const next = new URLSearchParams(params);
        for (const key of ['function', 'view', 'open_binary', 'open_build', 'service_order', 'filename', 'build_id', 'commit_id', 'binary_path']) {
            next.delete(key);
        }
        setParams(next);
    };
    return <section className="cluster-top-details">
        <Button view="outlined" onClick={close}><Icon data={ArrowLeft}/> {i18n('backToFunctions')}</Button>
        <h3 className="cluster-top-details__name">{scope.functionName}</h3>
        <FunctionBreakdown {...scope} orderBy={params.get('service_order') === 'cumulative_time' ? 'cumulative_time' : 'self_time'}
            view={readFunctionView(params)} onChange={view => setParams(writeFunctionView(params, view), { replace: true })}/>
    </section>;
}
