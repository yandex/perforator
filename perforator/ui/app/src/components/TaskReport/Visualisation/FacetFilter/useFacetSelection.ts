import React from 'react';

import { useSearchParams } from 'react-router-dom';

import type { FacetKind, FacetSelection } from '#flamegraph';
import { createEmptyFacetSelection, parseFacetSelection, serializeFacetSelection } from '#flamegraph';
import type { PprofLabelLayer } from '#flamegraph/pprof/options';


export function visibleSelection(serialized: string | null, hidden: readonly PprofLabelLayer[] = []) {
    const selection = parseFacetSelection(serialized);
    for (const kind of Object.keys(selection)) {
        if (hidden.includes(facetLayer(kind))) {
            delete selection[kind];
        }
    }
    return selection;
}

export function facetLayer(kind: string): PprofLabelLayer {
    return kind === 'process' || kind === 'thread' ? kind : 'container';
}

export function writeFacetSelection(query: URLSearchParams, selection: FacetSelection) {
    const value = serializeFacetSelection(selection);
    if (value) {
        query.set('facets', value);
    } else {
        query.delete('facets');
    }
}

export function useFacetSelection(hidden?: readonly PprofLabelLayer[]) {
    const [searchParams, setSearchParams] = useSearchParams();
    const serialized = searchParams.get('facets');
    const selection = React.useMemo(() => visibleSelection(serialized, hidden), [serialized, hidden]);
    const updateSelection = React.useCallback((update: (current: FacetSelection) => FacetSelection) => {
        setSearchParams(current => {
            const next = new URLSearchParams(current);
            writeFacetSelection(next, update(visibleSelection(current.get('facets'), hidden)));
            return next;
        });
    }, [hidden, setSearchParams]);
    const toggle = React.useCallback((kind: FacetKind, value: string, checked: boolean) => {
        updateSelection(current => {
            const values = new Set(current[kind]);
            if (checked) {
                values.add(value);
            } else {
                values.delete(value);
            }
            return { ...current, [kind]: values };
        });
    }, [updateSelection]);
    const clear = React.useCallback(() => updateSelection(createEmptyFacetSelection), [updateSelection]);

    return [selection, toggle, clear] as const;
}
