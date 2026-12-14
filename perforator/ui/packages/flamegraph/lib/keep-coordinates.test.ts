import { describe, expect, it } from '@jest/globals';

import { intersectKeepCoordinates } from './keep-coordinates';
import type { FormatNode } from './models/Profile';


const rows: FormatNode[][] = [
    [
        { parentIndex: -1, textId: 0, eventCount: 100, sampleCount: 100 },
    ],
    [
        { parentIndex: 0, textId: 1, eventCount: 60, sampleCount: 60 },
        { parentIndex: 0, textId: 2, eventCount: 40, sampleCount: 40 },
    ],
    [
        { parentIndex: 0, textId: 3, eventCount: 30, sampleCount: 30 },
        { parentIndex: 0, textId: 4, eventCount: 30, sampleCount: 30 },
        { parentIndex: 1, textId: 3, eventCount: 40, sampleCount: 40 },
    ],
    [
        { parentIndex: 0, textId: 5, eventCount: 30, sampleCount: 30 },
        { parentIndex: 1, textId: 5, eventCount: 30, sampleCount: 30 },
        { parentIndex: 2, textId: 5, eventCount: 40, sampleCount: 40 },
    ],
];

describe('intersectKeepCoordinates', () => {
    it('keeps only search matches below a selected facet', () => {
        const facetCoordinates = [1, 0];
        const searchCoordinates = [3, 0, 3, 2];

        expect(intersectKeepCoordinates(rows, facetCoordinates, searchCoordinates)).toEqual([3, 0]);
    });

    it('keeps a selected facet below a search match', () => {
        const facetCoordinates = [2, 0];
        const searchCoordinates = [1, 0];

        expect(intersectKeepCoordinates(rows, facetCoordinates, searchCoordinates)).toEqual([2, 0]);
    });

    it('returns no anchors for filters on disjoint branches', () => {
        const facetCoordinates = [1, 0];
        const searchCoordinates = [3, 2];

        expect(intersectKeepCoordinates(rows, facetCoordinates, searchCoordinates)).toEqual([]);
    });

    it('returns the provided filter when the other filter is inactive', () => {
        const facetCoordinates = [1, 0];

        expect(intersectKeepCoordinates(rows, facetCoordinates, null)).toBe(facetCoordinates);
        expect(intersectKeepCoordinates(rows, null, facetCoordinates)).toBe(facetCoordinates);
    });
});
