import React from 'react';

import { useSearchParams } from 'react-router-dom';

import type { FacetKind, FacetSelection } from '#flamegraph';
import { createEmptyFacetSelection, parseFacetSelection, serializeFacetSelection } from '#flamegraph';


export function useFacetSelection() {
    const [searchParams, setSearchParams] = useSearchParams();
    const serialized = searchParams.get('facets');
    const selection = React.useMemo(() => parseFacetSelection(serialized), [serialized]);
    const updateSelection = React.useCallback((update: (current: FacetSelection) => FacetSelection) => {
        setSearchParams(current => {
            const next = new URLSearchParams(current);
            const value = serializeFacetSelection(update(parseFacetSelection(current.get('facets'))));
            if (value) {
                next.set('facets', value);
            } else {
                next.delete('facets');
            }
            return next;
        });
    }, [setSearchParams]);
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
