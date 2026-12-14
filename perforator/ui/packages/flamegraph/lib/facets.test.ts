import * as fc from 'fast-check';

import { describe, expect, it } from '@jest/globals';

import { profileRowsArbitrary } from './__test-helpers__/profileRowsArbitrary';
import {
    buildFacetIndex,
    clearFacetSelectionKind,
    createEmptyFacetSelection,
    type FacetSelection,
    filterFacetValues,
    getAvailableFacetGroups,
    getDisplayedFacetGroups,
    getFacetKeepCoordinates,
    parseFacetSelection,
    serializeFacetSelection,
} from './facets';
import type { ProfileData } from './models/Profile';


const profileData: ProfileData = {
    rows: [
        [
            { parentIndex: -1, textId: 0, kind: 11, eventCount: 100, sampleCount: 100 },
        ],
        [
            { parentIndex: 0, textId: 1, kind: 8, eventCount: 60, sampleCount: 60 },
            { parentIndex: 0, textId: 2, kind: 8, eventCount: 40, sampleCount: 40 },
        ],
        [
            { parentIndex: 0, textId: 3, kind: 9, eventCount: 30, sampleCount: 30 },
            { parentIndex: 0, textId: 4, kind: 9, eventCount: 30, sampleCount: 30 },
            { parentIndex: 1, textId: 3, kind: 9, eventCount: 40, sampleCount: 40 },
        ],
        [
            { parentIndex: 0, textId: 5, kind: 10, eventCount: 30, sampleCount: 30 },
            { parentIndex: 1, textId: 6, kind: 10, eventCount: 30, sampleCount: 30 },
            { parentIndex: 2, textId: 12, kind: 10, eventCount: 40, sampleCount: 40 },
        ],
        [
            { parentIndex: 0, textId: 7, kind: 11, eventCount: 30, sampleCount: 30 },
            { parentIndex: 1, textId: 7, kind: 11, eventCount: 30, sampleCount: 30 },
            { parentIndex: 2, textId: 7, kind: 11, eventCount: 40, sampleCount: 40 },
        ],
    ],
    stringTable: [
        'all',
        'api',
        'jobs',
        'Worker-a1',
        'Main',
        'worker-1',
        'main',
        'looks-like-a-facet (container)',
        'container',
        'process',
        'thread',
        'function',
        'bash',
    ],
    meta: { eventType: 0, frameType: 0, version: 2 },
};

const nestedContainerProfileData: ProfileData = {
    rows: [
        [
            { parentIndex: -1, textId: 0, kind: 7, eventCount: 100, sampleCount: 100 },
        ],
        [
            { parentIndex: 0, textId: 1, kind: 5, eventCount: 60, sampleCount: 60 },
            { parentIndex: 0, textId: 2, kind: 5, eventCount: 40, sampleCount: 40 },
        ],
        [
            { parentIndex: 0, textId: 3, kind: 5, eventCount: 30, sampleCount: 30 },
            { parentIndex: 0, textId: 9, kind: 5, eventCount: 30, sampleCount: 30 },
            { parentIndex: 1, textId: 4, kind: 5, eventCount: 40, sampleCount: 40 },
        ],
        [
            { parentIndex: 0, textId: 6, kind: 8, eventCount: 30, sampleCount: 30 },
            { parentIndex: 1, textId: 6, kind: 8, eventCount: 30, sampleCount: 30 },
            { parentIndex: 2, textId: 6, kind: 8, eventCount: 40, sampleCount: 40 },
        ],
    ],
    stringTable: [
        'all',
        'outer-a',
        'outer-b',
        'inner-a',
        'inner-b',
        'container',
        'worker',
        'function',
        'process',
        'inner-c',
    ],
    meta: { eventType: 0, frameType: 0, version: 2 },
};

describe('flamegraph facets', () => {
    it('indexes unique facet values and their row coordinates', () => {
        const index = buildFacetIndex(profileData);

        expect(index.groups.map(group => [group.kind, group.values.map(value => value.value)])).toEqual([
            ['container.1', ['api', 'jobs']],
            ['process', ['Worker-a1', 'Main']],
            ['thread', ['bash', 'main', 'worker-1']],
        ]);
        expect(index.coordinates.process.get('Worker-a1')).toEqual([2, 0, 2, 2]);
        expect(index.coordinates['container.1'].has('looks-like-a-facet (container)')).toBe(false);
    });

    it('orders facet values by total event count', () => {
        const index = buildFacetIndex(profileData);

        expect(index.groups.map(group => [
            group.kind,
            group.values.map(value => [value.value, value.eventCount, value.eventPercent]),
        ])).toEqual([
            ['container.1', [['api', 60, 60], ['jobs', 40, 40]]],
            ['process', [['Worker-a1', 70, 70], ['Main', 30, 30]]],
            ['thread', [['bash', 40, 40], ['main', 30, 30], ['worker-1', 30, 30]]],
        ]);
    });

    it('preserves event-count order while filtering facet values', () => {
        const processValues = buildFacetIndex(profileData).groups
            .find(group => group.kind === 'process')!.values;

        expect(filterFacetValues(processValues, '', 50).values.map(value => value.value)).toEqual([
            'Worker-a1',
            'Main',
        ]);
        expect(filterFacetValues(processValues, 'worker', 50).values.map(value => value.value)).toEqual([
            'Worker-a1',
        ]);
    });

    it('keeps all facet values when no subtree filter is active', () => {
        const index = buildFacetIndex(profileData);

        expect(getDisplayedFacetGroups(profileData, index, null)).toBe(index.groups);
    });

    it('keeps the selected facet type complete while filtering other types', () => {
        const index = buildFacetIndex(profileData);
        const selection = createEmptyFacetSelection();
        selection['container.1'] = new Set(['api']);
        const keepCoordinates = getFacetKeepCoordinates(profileData, index, selection);

        const groups = getAvailableFacetGroups(profileData, index, selection, keepCoordinates);

        expect(groups.map(group => [
            group.kind,
            group.values.map(value => [value.value, value.eventCount, value.eventPercent]),
        ])).toEqual([
            ['container.1', [['api', 60, 60], ['jobs', 40, 40]]],
            ['process', [['Main', 30, 50], ['Worker-a1', 30, 50]]],
            ['thread', [['main', 30, 50], ['worker-1', 30, 50]]],
        ]);
    });

    it('uses only displayed descendants for ancestor facet counts', () => {
        const index = buildFacetIndex(profileData);
        const selection = createEmptyFacetSelection();
        selection.process = new Set(['Worker-a1']);
        const keepCoordinates = getFacetKeepCoordinates(profileData, index, selection);

        const groups = getAvailableFacetGroups(profileData, index, selection, keepCoordinates);

        expect(groups.map(group => [
            group.kind,
            group.values.map(value => [value.value, value.eventCount]),
        ])).toEqual([
            ['container.1', [['jobs', 40], ['api', 30]]],
            ['process', [['Worker-a1', 70], ['Main', 30]]],
            ['thread', [['bash', 40], ['worker-1', 30]]],
        ]);
    });

    it('applies other facet types while keeping each own type available', () => {
        const index = buildFacetIndex(profileData);
        const selection = createEmptyFacetSelection();
        selection['container.1'] = new Set(['api']);
        selection.process = new Set(['Worker-a1']);
        const keepCoordinates = getFacetKeepCoordinates(profileData, index, selection);

        const groups = getAvailableFacetGroups(profileData, index, selection, keepCoordinates);

        expect(groups.map(group => [
            group.kind,
            group.values.map(value => [value.value, value.eventCount]),
        ])).toEqual([
            ['container.1', [['jobs', 40], ['api', 30]]],
            ['process', [['Main', 30], ['Worker-a1', 30]]],
            ['thread', [['worker-1', 30]]],
        ]);
    });

    it('uses OR within a facet and AND between facets', () => {
        const index = buildFacetIndex(profileData);
        const selection = createEmptyFacetSelection();
        selection['container.1'] = new Set(['api', 'jobs']);
        selection.process = new Set(['Worker-a1']);

        expect(getFacetKeepCoordinates(profileData, index, selection)).toEqual([2, 0, 2, 2]);

        selection['container.1'] = new Set(['api']);
        expect(getFacetKeepCoordinates(profileData, index, selection)).toEqual([2, 0]);
    });

    it('does not create a renderer filter when nothing is selected', () => {
        const index = buildFacetIndex(profileData);

        expect(getFacetKeepCoordinates(profileData, index, createEmptyFacetSelection())).toBeNull();
    });

    it('does not revisit function-only tail rows when filtering and counting facets', () => {
        const index = buildFacetIndex(profileData);
        const selection = { process: new Set(['Worker-a1']), thread: new Set(['worker-1']) };
        const keep = getFacetKeepCoordinates(profileData, index, selection);
        const groups = getAvailableFacetGroups(profileData, index, selection, keep);
        const rows = [...profileData.rows];
        Object.defineProperty(rows, 4, {
            get: () => { throw new Error('Visited the function-only tail'); },
        });
        const guardedProfile = { ...profileData, rows };

        expect(getFacetKeepCoordinates(guardedProfile, index, selection)).toEqual(keep);
        expect(getAvailableFacetGroups(guardedProfile, index, selection, keep)).toEqual(groups);
    });

    it('counts function anchors below the deepest facet for direct callers', () => {
        const index = buildFacetIndex(profileData);
        const groups = getDisplayedFacetGroups(profileData, index, [4, 0]);

        expect(groups.map(group => [group.kind, group.values.map(value => [value.value, value.eventCount])]))
            .toEqual([
                ['container.1', [['api', 30]]],
                ['process', [['Worker-a1', 30]]],
                ['thread', [['worker-1', 30]]],
            ]);
    });

    it('clears only the selected facet kind', () => {
        const selection = createEmptyFacetSelection();
        selection['container.1'] = new Set(['api']);
        selection.thread = new Set(['main']);

        const result = clearFacetSelectionKind(selection, 'container.1');

        expect(result['container.1']).toEqual(new Set());
        expect(result.thread).toEqual(new Set(['main']));
    });

    it('groups containers by their one-based nesting level', () => {
        const index = buildFacetIndex(nestedContainerProfileData);

        expect(index.groups.map(group => [group.kind, group.title, group.values.map(value => value.value)]))
            .toEqual([
                ['container.1', 'Containers (1)', ['outer-a', 'outer-b']],
                ['container.2', 'Containers (2)', ['inner-b', 'inner-a', 'inner-c']],
                ['process', 'Processes', ['worker']],
            ]);
    });

    it('uses AND between container levels and keeps only the selected level complete', () => {
        const index = buildFacetIndex(nestedContainerProfileData);
        const selection = createEmptyFacetSelection();
        selection['container.1'] = new Set(['outer-a']);
        selection['container.2'] = new Set(['inner-a']);
        const keepCoordinates = getFacetKeepCoordinates(nestedContainerProfileData, index, selection);

        expect(keepCoordinates).toEqual([2, 0]);
        expect(getAvailableFacetGroups(
            nestedContainerProfileData,
            index,
            selection,
            keepCoordinates,
        ).map(group => [group.kind, group.values.map(value => value.value)])).toEqual([
            ['container.1', ['outer-a']],
            ['container.2', ['inner-a', 'inner-c']],
            ['process', ['worker']],
        ]);
    });


});

describe('facet URL state', () => {
    it('round-trips arbitrary values through URLSearchParams', () => {
        fc.assert(fc.property(fc.array(fc.string()), values => {
            const selection = { process: new Set(values), thread: new Set(['%2F', 'a+b', '"\\', 'ёж']) };
            const search = new URLSearchParams({ facets: serializeFacetSelection(selection)! });
            const restored = parseFacetSelection(new URLSearchParams(search.toString()).get('facets'));
            expect(restored).toEqual(selection);
        }), { seed: 0x5eedc0de, numRuns: 200 });
    });

    it.each([null, '', '{', 'null', '[]', 'true', '{"process":[42],"container":["legacy"],"service":["remote"]}'])(
        'ignores invalid URL state %s', value => {
            expect(parseFacetSelection(value)).toEqual(createEmptyFacetSelection());
        },
    );

    it('removes empty state and preserves selected values absent from the profile', () => {
        expect(serializeFacetSelection(createEmptyFacetSelection())).toBeNull();
        const selection = parseFacetSelection('{"process":["missing"]}');
        const index = buildFacetIndex(null);
        expect(getAvailableFacetGroups(null, index, selection, null)).toEqual([{
            kind: 'process', title: 'Processes',
            values: [{ value: 'missing', eventCount: 0, eventPercent: 0 }],
        }]);
    });
});

describe('generated facet profiles', () => {
    it('matches an independent path-walking filter and residual-weight counter', () => {
        fc.assert(fc.property(
            profileRowsArbitrary({ includeBaseCounts: false, maxNodes: 80 }),
            fc.array(fc.nat(), { minLength: 3, maxLength: 3 }),
            ({ rows, stringTable }, choices) => {
                const kinds = ['container', 'process', 'thread', 'function'];
                const data: ProfileData = {
                    rows: rows.map((row, h) => row.map(node => ({
                        ...node, kind: stringTable.length + (h === 0 ? 3 : node.textId % kinds.length),
                    }))),
                    stringTable: [...stringTable, ...kinds],
                    meta: { eventType: 0, frameType: 0, version: 2 },
                };
                const path = (height: number, index: number) => {
                    const nodes = [];
                    let currentIndex = index;
                    for (let h = height; h >= 0; h--) {
                        const node = data.rows[h][currentIndex];
                        nodes.unshift(node);
                        currentIndex = node.parentIndex;
                    }
                    let containerLevel = 0;
                    const values: Record<string, Set<string>> = {};
                    for (const node of nodes) {
                        const layer = data.stringTable[node.kind!];
                        const kind = layer === 'container' ? `container.${++containerLevel}` : layer;
                        (values[kind] ??= new Set()).add(data.stringTable[node.textId]);
                    }
                    return values;
                };
                const index = buildFacetIndex(data);
                const selection: FacetSelection = Object.fromEntries(index.groups.map((group, i) => [
                    group.kind,
                    new Set(group.values.filter((_, j) => Math.floor(choices[i % choices.length] / 2 ** (j % 16)) % 2 !== 0).map(value => value.value)),
                ]));
                const selected = Object.entries(selection).filter(([, values]) => values.size > 0);
                const matches = (values: Record<string, Set<string>>, except?: string) => selected.every(([kind, wanted]) => (
                    kind === except || [...wanted].some(value => values[kind]?.has(value))
                ));
                const expectedCoordinates: number[] = [];
                const contributions: { values: Record<string, Set<string>>; weight: number }[] = [];
                for (let h = 0; h < data.rows.length; h++) {
                    for (let i = 0; i < data.rows[h].length; i++) {
                        const node = data.rows[h][i];
                        const values = path(h, i);
                        if (matches(values) && (h === 0 || !matches(path(h - 1, node.parentIndex)))) {
                            expectedCoordinates.push(h, i);
                        }
                        const childWeight = (data.rows[h + 1] ?? []).filter(child => child.parentIndex === i)
                            .reduce((sum, child) => sum + child.eventCount, 0);
                        contributions.push({ values, weight: node.eventCount - childWeight });
                    }
                }
                const keep = getFacetKeepCoordinates(data, index, selection);
                expect(keep).toEqual(selected.length > 0 ? expectedCoordinates : null);

                const available = getAvailableFacetGroups(data, index, selection, keep);
                for (const group of index.groups) {
                    const matching = contributions.filter(({ values }) => matches(values, group.kind));
                    const total = matching.reduce((sum, { weight }) => sum + weight, 0);
                    const actualValues = available.find(candidate => candidate.kind === group.kind)?.values ?? [];
                    for (const value of group.values) {
                        const count = matching.filter(({ values }) => values[group.kind]?.has(value.value))
                            .reduce((sum, { weight }) => sum + weight, 0);
                        const actual = actualValues.find(candidate => candidate.value === value.value);
                        if (count > 0 || selection[group.kind]?.has(value.value)) {
                            expect(actual?.eventCount).toBe(count);
                            expect(actual?.eventPercent).toBeCloseTo(total > 0 ? 100 * count / total : 0);
                        } else {
                            expect(actual?.eventCount ?? 0).toBe(0);
                        }
                    }
                }
            },
        ), { seed: 0x5eedc0de, numRuns: 200 });
    });
});
