import { useCallback, useEffect, useMemo, useState } from 'react';

import { Link as RouterLink, useSearchParams } from 'react-router-dom';

import { ArrowUpRight, ChevronDown, ChevronRight } from '@gravity-ui/icons';
import type { Cell, ColumnDef, Header } from '@gravity-ui/table';
import { Table as GravityTable, useTable } from '@gravity-ui/table';
import type { ExpandedState, SortingState } from '@gravity-ui/table/tanstack';
import { getCoreRowModel, getExpandedRowModel, getSortedRowModel } from '@gravity-ui/table/tanstack';
import { ActionTooltip, Button, ClipboardButton, HelpMark, Icon, Loader, TextInput } from '@gravity-ui/uikit';

import { routes } from 'src/const/routes';
import type { ClusterTopGeneration } from 'src/generated/perforator/proto/perforator/perforator';
import { cn } from 'src/utils/cn';
import { useTypedQuery } from 'src/utils/query';

import { ErrorPanel } from '../ErrorPanel/ErrorPanel';

import { FunctionBreakdown } from './ClusterTopFunctionDetails';
import { CoreProgress } from './CoreProgress';
import { type FunctionView, servicesView, writeFunctionView } from './functionView';
import i18n from './i18n';
import { useFunctionTopQuery } from './queries';
import type { ClusterTopRow } from './utils';
import { convertToFunctionRow, countHoursInterval } from './utils';

import './ClusterTopTable.css';


const b = cn('cluster-top-table');

const nameColumn = b('name');

type ClusterTopOrderColumnId = 'Count.Self' | 'Count.Cumulative';

type ClusterTopOrderBy = 'self_time' | 'cumulative_time';

const DEFAULT_SORTING: SortingState = [{ id: 'Count.Self', desc: true }];

const ORDER_BY_BY_COLUMN_ID: Record<ClusterTopOrderColumnId, ClusterTopOrderBy> = {
    'Count.Self': 'self_time',
    'Count.Cumulative': 'cumulative_time',
};

function isClusterTopOrderColumnId(id: string): id is ClusterTopOrderColumnId {
    return id in ORDER_BY_BY_COLUMN_ID;
}

function getOrderBy(sorting: SortingState): ClusterTopOrderBy {
    const columnId = sorting[0]?.id;

    return columnId && isClusterTopOrderColumnId(columnId) ? ORDER_BY_BY_COLUMN_ID[columnId] : ORDER_BY_BY_COLUMN_ID['Count.Self'];
}

const getColumns = (getDetailsHref: (name: string) => string): ColumnDef<ClusterTopRow, string | number>[] => [
    {
        id: 'Name',
        accessorKey: 'Name',
        header: i18n('name'),
        size: 600,
        enableSorting: false,
        cell: ({ row, getValue }) => {
            return <span className={b('function-name', nameColumn)}>
                <button type="button" className={b('expand')} aria-expanded={row.getIsExpanded()}
                    onClick={row.getToggleExpandedHandler()}>
                    <Icon data={row.getIsExpanded() ? ChevronDown : ChevronRight} size={16}/>
                    {getValue<string>()}
                </button>
                <ClipboardButton text={row.original.Name} size="xs"/>
                <ActionTooltip title={i18n('openFunctionPage')}>
                    <Button component={RouterLink} role="link" view="flat" size="xs" to={getDetailsHref(row.original.Name)}
                        aria-label={`${i18n('openFunctionPage')} · ${row.original.Name}`}>
                        <Button.Icon><Icon data={ArrowUpRight} size={12}/></Button.Icon>
                    </Button>
                </ActionTooltip>
            </span>;
        },
    },
    {
        id: 'Count.Self',
        accessorFn: (row) => row.Count.Self,
        header: () => <>{i18n('selfCores')}<HelpMark>{i18n('selfHelp')}</HelpMark></>,
        size: 100,
        enableSorting: true,
        sortDescFirst: true,
        cell: ({ row, getValue }) => <CoreProgress value={row.original.Count.SelfPctValue}
            text={`${Math.round(getValue<number>())} (${row.original.Count.SelfPct})`}/>,
    },
    {
        id: 'Count.Cumulative',
        accessorFn: (row) => row.Count.Cumulative,
        header: () => <>{i18n('totalCores')}<HelpMark>{i18n('totalHelp')}</HelpMark></>,
        size: 100,
        enableSorting: true,
        sortDescFirst: true,
        cell: ({ row, getValue }) => <CoreProgress cumulative value={row.original.Count.CumulativePctValue}
            text={`${Math.round(getValue<number>())} (${row.original.Count.CumulativePct})`}/>,
    },
];

function cellCn(cell?: Cell<ClusterTopRow, unknown>) {
    return b('cell', { count: cell?.column.id.includes('Count') });
}

function headerCn(header: Header<ClusterTopRow, unknown>) {
    return b('header', { count: header.column.id.includes('Count') });
}

const EmptyView = () => {
    return <div className={'cluster-top-table__empty'}><Loader className={b('loader')}/></div>;
};

interface ClusterTopTableProps {
    generation: ClusterTopGeneration;
}

export const ClusterTopTable: React.FC<ClusterTopTableProps> = ({ generation }) => {
    const [expanded, setExpanded] = useState<ExpandedState>({});
    const [views, setViews] = useState(new Map<string, FunctionView>());
    const [params] = useSearchParams();
    const [sorting, setSorting] = useState<SortingState>(DEFAULT_SORTING);
    const [getQuery, setQuery] = useTypedQuery<'query'>();
    const currentFilter = getQuery('query');
    const [filterInput, setFilterInput] = useState<string>(currentFilter ?? '');
    const setCurrentFilter = (v: string) => setQuery({ query: v });
    const orderBy = getOrderBy(sorting);

    const getDetailsHref = useCallback((name: string) => {
        const next = writeFunctionView(params, views.get(name) ?? servicesView);
        next.set('function', name);
        if (orderBy === 'cumulative_time') {
            next.set('service_order', orderBy);
        }
        return `${routes.clusterTop}?${next}`;
    }, [params, views, orderBy]);

    const { data: functionTopPages, error, isFetchNextPageError, isLoadingError, hasNextPage, isPending: loading, fetchNextPage, isFetchingNextPage } = useFunctionTopQuery({ currentFilter, generation: generation.ID, orderBy, generationStatus: generation.GenerationStatus });
    const data = useMemo(() => {
        const interval = countHoursInterval(generation);
        return functionTopPages?.pages.flatMap(page => (page.Instances ?? []).map(entry => convertToFunctionRow(entry, interval))) ?? [];
    }, [generation, functionTopPages]);
    useEffect(() => {
        setExpanded({});
        setViews(new Map());
    }, [generation.ID, currentFilter, orderBy]);
    const columns = useMemo(() => getColumns(getDetailsHref), [getDetailsHref]);

    const table = useTable({
        columns,
        data,
        enableExpanding: true,
        enableSorting: true,
        enableMultiSort: false,
        enableSortingRemoval: false,
        manualSorting: true,
        getRowId: (row, _, parent) => JSON.stringify([row.Name, Boolean(parent)]),
        getRowCanExpand: row => row.depth === 0,
        getSubRows: row => row.type === 'function' ? [{ ...row, type: 'details' as const }] : undefined,
        getCoreRowModel: getCoreRowModel(),
        getExpandedRowModel: getExpandedRowModel(),
        getSortedRowModel: getSortedRowModel(),
        onSortingChange: setSorting,
        onExpandedChange: setExpanded,
        autoResetExpanded: false,
        state: {
            expanded,
            sorting,
        },
    });

    if (error && isLoadingError) {
        return <ErrorPanel message={error?.message} />;
    }

    return (
        <>
            <form className={b('filter__form')} onSubmit={(e) => {e.preventDefault();setCurrentFilter(filterInput);}}>
                <TextInput
                    placeholder={i18n('functionPatternPlaceholder')}
                    value={filterInput}
                    onUpdate={setFilterInput}
                    className={b('filter__input')}
                    hasClear
                />
                <Button loading={loading && currentFilter !== ''} className={b('search-button')} view={'action'} disabled={currentFilter === filterInput} onClick={() => setCurrentFilter(filterInput)}>{i18n('search')}</Button>
            </form>
            {isFetchNextPageError && <ErrorPanel message={error?.message} />}
            {loading ? <EmptyView/> :
                <>
                    <GravityTable className={b()} cellClassName={cellCn} headerCellClassName={headerCn} table={table}
                        getIsCustomRow={row => row.depth > 0}
                        renderCustomRowContent={({ row }) => <td colSpan={columns.length} className="cluster-top-table__details">
                            <FunctionBreakdown generation={generation} functionName={row.original.Name} orderBy={orderBy}
                                view={views.get(row.original.Name) ?? servicesView}
                                onChange={view => setViews(previous => new Map(previous).set(row.original.Name, view))}/>
                        </td>}
                        rowClassName={row => row?.getCanExpand() ? b('function-row') : ''}
                        rowAttributes={row => row.getCanExpand() ? {
                            onClick: event => {
                                if (event.target instanceof Element && !event.target.closest('button, a')) {
                                    row.toggleExpanded();
                                }
                            },
                        } : {}}/>
                    {hasNextPage && (
                        <div className={b('load-more')}>
                            <Button onClick={() => fetchNextPage()} loading={isFetchingNextPage} view="outlined">
                                {i18n('loadMore')}
                            </Button>
                        </div>
                    )}
                </>
            }
        </>
    );
};
