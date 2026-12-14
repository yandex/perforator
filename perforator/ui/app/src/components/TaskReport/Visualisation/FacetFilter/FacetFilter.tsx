import React from 'react';

import {
    type FacetGroup,
    type FacetKind,
    type FacetSelection,
    filterFacetValues,
} from '#flamegraph';

import { Button, Checkbox, Disclosure, TextInput } from '@gravity-ui/uikit';

import { cn } from 'src/utils/cn';

import './FacetFilter.css';


const b = cn('facet-filter');
const MAX_VISIBLE_VALUES = 50;

interface FacetFilterProps {
    id: string;
    groups: FacetGroup[];
    selection: FacetSelection;
    activeCount: number;
    collapsed: boolean;
    onToggle: (kind: FacetKind, value: string, checked: boolean) => void;
    onClear: () => void;
}

export const FacetFilter: React.FC<FacetFilterProps> = ({
    id,
    groups,
    selection,
    activeCount,
    collapsed,
    onToggle,
    onClear,
}) => {
    const [query, setQuery] = React.useState('');
    const normalizedQuery = query.trim().toLocaleLowerCase();
    const visibleGroups = groups.map(group => ({
        ...group,
        totalCount: group.values.length,
        ...filterFacetValues(group.values, normalizedQuery, MAX_VISIBLE_VALUES),
    })).filter(group => group.values.length > 0);

    return (
        <aside id={id} className={b()} aria-label="Flamegraph filters" hidden={collapsed}>
            <div className={b('header')}>
                <h2 className={b('title')}>Filters</h2>
                {activeCount > 0 && (
                    <Button view="flat" size="s" onClick={onClear}>
                        Clear {activeCount}
                    </Button>
                )}
            </div>
            <TextInput
                className={b('search')}
                aria-label="Find a facet value"
                placeholder="Find a value"
                value={query}
                onUpdate={setQuery}
                hasClear
            />
            <div className={b('groups')}>
                {visibleGroups.map(group => {
                    return <Disclosure
                        className={b('group')}
                        key={group.kind}
                        defaultExpanded
                        summary={<span className={b('group-title')}>
                            {group.title}
                            <span className={b('group-count')}>{group.totalCount}</span>
                        </span>}
                    >
                        <div className={b('values')}>
                            {group.values.map(value => {
                                const eventPercent = `${value.eventPercent.toFixed(2)}%`;
                                const eventDetails = `${value.eventCount} events`;

                                return <Checkbox
                                    className={b('checkbox')}
                                    key={value.value}
                                    checked={selection[group.kind]?.has(value.value) ?? false}
                                    aria-label={`${value.value}: ${eventPercent} of total event count, ${eventDetails}`}
                                    onUpdate={checked => onToggle(group.kind, value.value, checked)}
                                >
                                    <span className={b('value')} title={`${value.value}: ${eventDetails}`}>
                                        <span className={b('value-name')}>{value.value}</span>
                                        <span className={b('value-percent')}>
                                            {eventPercent}
                                        </span>
                                    </span>
                                </Checkbox>;
                            })}
                        </div>
                        {group.matchingCount > group.values.length && (
                            <div className={b('more')}>
                                {group.matchingCount - group.values.length} more — narrow the search
                            </div>
                        )}
                    </Disclosure>;
                })}
                {visibleGroups.length === 0 && (
                    <div className={b('empty')} role="status">No matching values</div>
                )}
            </div>
        </aside>
    );
};
