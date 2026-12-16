import React from 'react';

import {
    type FacetGroup,
    type FacetKind,
    type FacetSelection,
    filterFacetValues,
} from '#flamegraph';
import { labelLayers, type PprofLabelLayer } from '#flamegraph/pprof/options';

import { Eye, EyeSlash } from '@gravity-ui/icons';
import { Button, Checkbox, Disclosure, Icon, TextInput } from '@gravity-ui/uikit';

import { cn } from 'src/utils/cn';

import { FacetValueName } from './FacetValueName';
import { facetLayer } from './useFacetSelection';

import './FacetFilter.css';


const b = cn('facet-filter');
const MAX_VISIBLE_VALUES = 50;

export interface LayerControls {
    hidden: readonly PprofLabelLayer[];
    disabled: boolean;
    onToggle: (layer: PprofLabelLayer) => void;
}

const hiddenGroups: Record<PprofLabelLayer, FacetGroup> = {
    container: { kind: 'container.1', title: 'Containers', values: [] },
    process: { kind: 'process', title: 'Processes', values: [] },
    thread: { kind: 'thread', title: 'Threads', values: [] },
};

interface FacetFilterProps {
    layers?: LayerControls;
    elementRef: React.Ref<HTMLElement>;
    id: string;
    groups: FacetGroup[];
    selection: FacetSelection;
    activeCount: number;
    collapsed: boolean;
    onToggle: (kind: FacetKind, value: string, checked: boolean) => void;
    onClear: () => void;
}

export const FacetFilter: React.FC<FacetFilterProps> = ({
    elementRef,
    id,
    layers,
    groups,
    selection,
    activeCount,
    collapsed,
    onToggle,
    onClear,
}) => {
    const [query, setQuery] = React.useState('');
    const normalizedQuery = query.trim().toLocaleLowerCase();
    // Hidden layers have no frames in the rendered graph. Keep one control to restore each layer.
    const allGroups = layers ? labelLayers.flatMap(layer => layers.hidden.includes(layer)
        ? [hiddenGroups[layer]]
        : groups.filter(group => facetLayer(group.kind) === layer)) : groups;
    const visibleGroups = allGroups.map(group => ({
        layer: facetLayer(group.kind),
        ...group,
        totalCount: group.values.length,
        ...filterFacetValues(group.values, normalizedQuery, MAX_VISIBLE_VALUES),
    })).filter(group => group.values.length > 0 || layers?.hidden.includes(group.layer));

    return (
        <aside ref={elementRef} id={id} className={b()} aria-label="Flamegraph filters" hidden={collapsed}>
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
                {visibleGroups.map((group, groupIndex) => {
                    const isHidden = layers?.hidden.includes(group.layer);
                    const isFirstGroupInLayer = visibleGroups.findIndex(candidate => candidate.layer === group.layer)
                        === groupIndex;
                    const visibilityAction = `${isHidden ? 'Show' : 'Hide'} ${group.layer} layer`;

                    return <Disclosure
                        className={b('group')}
                        key={group.kind}
                        defaultExpanded={!isHidden}
                        disabled={group.values.length === 0}
                        summary={<span className={b('group-title')}>
                            {group.title}
                            {!isHidden && <span className={b('group-count')}>{group.totalCount}</span>}
                        </span>}
                    >
                        {layers && <Disclosure.Summary>
                            {(_summaryProps, defaultSummary) => (
                                <div className={b('group-heading')}>
                                    {React.cloneElement(defaultSummary, { className: b('group-trigger') })}
                                    {isFirstGroupInLayer && (
                                        <Button
                                            className={b('visibility')}
                                            view="flat"
                                            size="s"
                                            selected={isHidden}
                                            disabled={layers.disabled}
                                            title={visibilityAction}
                                            aria-label={visibilityAction}
                                            aria-pressed={isHidden}
                                            onClick={() => layers.onToggle(group.layer)}
                                        >
                                            <Icon data={isHidden ? EyeSlash : Eye} size={16} />
                                        </Button>
                                    )}
                                </div>
                            )}
                        </Disclosure.Summary>}
                        <div className={b('values')}>
                            {group.values.map(value => {
                                const eventPercent = `${value.eventPercent.toFixed(2)}%`;
                                const eventDetails = `${value.eventCount} events`;

                                return <Checkbox
                                    className={b('checkbox')}
                                    key={value.value}
                                    checked={selection[group.kind]?.has(value.value) ?? false}
                                    controlProps={{
                                        'aria-label': `${value.value}: ${eventPercent} of total event count, ${eventDetails}`,
                                    }}
                                    onUpdate={checked => onToggle(group.kind, value.value, checked)}
                                >
                                    <span className={b('value')} title={`${value.value}: ${eventDetails}`}>
                                        <FacetValueName className={b('value-name')} label={value.value} />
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
