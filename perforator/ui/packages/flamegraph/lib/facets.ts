import { groupCoordinatesByHeight } from './keep-coordinates';
import type { ProfileData } from './models/Profile';


export type ContainerFacetKind = `container.${number}`;
export type FacetKind = 'process' | 'thread' | ContainerFacetKind;
export type FacetCoordinates = number[];

export interface FacetValue {
    value: string;
    eventCount: number;
    eventPercent: number;
}

export interface FacetGroup {
    kind: FacetKind;
    title: string;
    values: FacetValue[];
}

export interface FacetIndex {
    /**
     * Rows through the deepest indexed facet. Performance optimisation: skip later
     * rows during filtering and counting because they cannot add facet matches.
     */
    rowCount: number;
    groups: FacetGroup[];
    coordinates: Record<string, Map<string, FacetCoordinates>>;
}

export function filterFacetValues(
    values: FacetValue[],
    normalizedQuery: string,
    maxVisibleValues: number,
) {
    const matchingValues = values
        .filter(value => !normalizedQuery || value.value.toLocaleLowerCase().includes(normalizedQuery));

    return {
        matchingCount: matchingValues.length,
        values: matchingValues.slice(0, maxVisibleValues),
    };
}

export type FacetSelection = Record<string, ReadonlySet<string>>;

const containerFacetKindRegex = /^container\.([1-9]\d*)$/;

function getContainerLevel(kind: string): number | undefined {
    const match = containerFacetKindRegex.exec(kind);
    return match ? Number(match[1]) : undefined;
}

function isFacetKind(kind: string | undefined): kind is FacetKind {
    return kind === 'process'
        || kind === 'thread'
        || kind !== undefined && containerFacetKindRegex.test(kind);
}

function getFacetTitle(kind: FacetKind): string {
    if (kind === 'process') {
        return 'Processes';
    }
    if (kind === 'thread') {
        return 'Threads';
    }
    return `Containers (${getContainerLevel(kind)})`;
}

function compareFacetKinds(left: FacetKind, right: FacetKind): number {
    const leftLevel = getContainerLevel(left);
    const rightLevel = getContainerLevel(right);
    return leftLevel !== undefined && rightLevel !== undefined
        ? leftLevel - rightLevel
        : left.localeCompare(right);
}

function getSelectionValues(selection: FacetSelection, kind: FacetKind): ReadonlySet<string> {
    return selection[kind] ?? new Set();
}

function getSelectedFacetKinds(selection: FacetSelection): FacetKind[] {
    return Object.keys(selection)
        .filter((kind): kind is FacetKind => isFacetKind(kind) && selection[kind].size > 0)
        .sort(compareFacetKinds);
}

export function createEmptyFacetSelection(): FacetSelection {
    return {
        process: new Set(),
        thread: new Set(),
    };
}

export function clearFacetSelectionKind(selection: FacetSelection, kind: FacetKind): FacetSelection {
    return {
        ...selection,
        [kind]: new Set(),
    };
}

function compareFacetValues(left: FacetValue, right: FacetValue): number {
    return right.eventCount - left.eventCount
        || left.value.localeCompare(right.value);
}

function getFacetKind(layer: string | undefined, containerLevel: number): FacetKind | undefined {
    if (layer === 'container') {
        return `container.${containerLevel}`;
    }
    return layer === 'process' || layer === 'thread' ? layer : undefined;
}

// Repeated process/thread labels expose the same subtree. Keep its highest anchor
// so its events are counted only once, including when another facet filters it.
function hasMatchingFacetAncestor(
    profileData: ProfileData,
    height: number,
    parentIndex: number,
    layer: string,
    value: string,
): boolean {
    let index = parentIndex;
    for (let h = height - 1; h >= 0; h--) {
        const parent = profileData.rows[h][index];
        if (parent.kind !== undefined && profileData.stringTable[parent.kind] === layer
            && profileData.stringTable[parent.textId] === value) {
            return true;
        }
        index = parent.parentIndex;
    }
    return false;
}

export function buildFacetIndex(profileData: ProfileData | null): FacetIndex {
    let rowCount = 0;
    const coordinates: FacetIndex['coordinates'] = {};
    const eventCounts: Record<string, Map<string, number>> = {};

    if (profileData) {
        let containerLevels = new Uint32Array(0);
        for (let height = 0; height < profileData.rows.length; height++) {
            const row = profileData.rows[height];
            const nextContainerLevels = new Uint32Array(row.length);
            for (let index = 0; index < row.length; index++) {
                const node = row[index];
                const layer = node.kind === undefined ? undefined : profileData.stringTable[node.kind];
                const containerLevel = (containerLevels[node.parentIndex] ?? 0) + (layer === 'container' ? 1 : 0);
                nextContainerLevels[index] = containerLevel;
                const kind = getFacetKind(layer, containerLevel);
                if (!kind) {
                    continue;
                }

                const value = profileData.stringTable[node.textId] ?? '';
                if (!value) {
                    continue;
                }

                if (layer !== 'container'
                    && hasMatchingFacetAncestor(profileData, height, node.parentIndex, layer, value)) {
                    continue;
                }

                rowCount = height + 1;
                coordinates[kind] ??= new Map();
                eventCounts[kind] ??= new Map();
                const valueCoordinates = coordinates[kind].get(value) ?? [];
                valueCoordinates.push(height, index);
                coordinates[kind].set(value, valueCoordinates);
                eventCounts[kind].set(value, (eventCounts[kind].get(value) ?? 0) + node.eventCount);
            }
            containerLevels = nextContainerLevels;
        }
    }

    const totalEventCount = profileData?.rows[0]?.[0]?.eventCount ?? 0;
    const groups = (Object.keys(eventCounts) as FacetKind[]).sort(compareFacetKinds).map(kind => ({
        kind,
        title: getFacetTitle(kind),
        values: Array.from(coordinates[kind], ([value]) => {
            const eventCount = eventCounts[kind].get(value) ?? 0;

            return {
                value,
                eventCount,
                eventPercent: totalEventCount > 0 ? 100 * eventCount / totalEventCount : 0,
            };
        }).sort(compareFacetValues),
    })).filter(group => group.values.length > 0);

    return { groups, coordinates, rowCount };
}

function getDisplayedEventCounts(
    profileData: ProfileData,
    keepCoordinates: FacetCoordinates,
    facetRowCount: number,
): Float64Array[] {
    let rowCount = facetRowCount;
    const anchorsByHeight = groupCoordinatesByHeight(keepCoordinates);
    // Direct callers may supply function anchors below the indexed facets.
    for (const height of anchorsByHeight.keys()) {
        rowCount = Math.max(rowCount, height + 1);
    }

    const keptSubtrees: Uint8Array[] = [];
    const displayedEventCounts: Float64Array[] = [];
    let keptParents = new Uint8Array(0);

    // Keep anchors expose their full subtrees; only their event contribution is visible in ancestors.
    for (let height = 0; height < rowCount; height++) {
        const row = profileData.rows[height];
        const anchors = anchorsByHeight.get(height);
        const keptNodes = new Uint8Array(row.length);
        const eventCounts = new Float64Array(row.length);

        for (let index = 0; index < row.length; index++) {
            const node = row[index];
            const isKept = anchors?.has(index) || (height > 0 && keptParents[node.parentIndex] === 1);
            if (isKept) {
                keptNodes[index] = 1;
                eventCounts[index] = node.eventCount;
            }
        }

        keptSubtrees.push(keptNodes);
        displayedEventCounts.push(eventCounts);
        keptParents = keptNodes;
    }

    // Roll displayed event counts up through the partial ancestor paths without double-counting kept subtrees.
    for (let height = rowCount - 1; height > 0; height--) {
        const row = profileData.rows[height];
        for (let index = 0; index < row.length; index++) {
            const parentIndex = row[index].parentIndex;
            if (keptSubtrees[height - 1][parentIndex] === 0) {
                displayedEventCounts[height - 1][parentIndex] += displayedEventCounts[height][index];
            }
        }
    }

    return displayedEventCounts;
}

export function getDisplayedFacetGroups(
    profileData: ProfileData | null,
    facetIndex: FacetIndex,
    keepCoordinates: FacetCoordinates | null,
): FacetGroup[] {
    if (!profileData || keepCoordinates === null) {
        return facetIndex.groups;
    }
    if (keepCoordinates.length === 0) {
        return [];
    }

    const displayedEventCounts = getDisplayedEventCounts(profileData, keepCoordinates, facetIndex.rowCount);
    const totalEventCount = displayedEventCounts[0]?.[0] ?? 0;
    return facetIndex.groups.map(group => ({
        ...group,
        values: group.values.flatMap(value => {
            const coordinates = facetIndex.coordinates[group.kind].get(value.value) ?? [];
            let eventCount = 0;
            for (let n = 0; n < coordinates.length; n += 2) {
                eventCount += displayedEventCounts[coordinates[n]][coordinates[n + 1]];
            }

            return eventCount > 0 ? [{
                ...value,
                eventCount,
                eventPercent: totalEventCount > 0 ? 100 * eventCount / totalEventCount : 0,
            }] : [];
        }).sort(compareFacetValues),
    })).filter(group => group.values.length > 0);
}

export function getAvailableFacetGroups(
    profileData: ProfileData | null,
    facetIndex: FacetIndex,
    selection: FacetSelection,
    keepCoordinates: FacetCoordinates | null,
): FacetGroup[] {
    const displayedGroups = getDisplayedFacetGroups(profileData, facetIndex, keepCoordinates);

    const kinds = new Set([...facetIndex.groups.map(group => group.kind), ...getSelectedFacetKinds(selection)]);
    return [...kinds].sort(compareFacetKinds).flatMap(kind => {
        let availableGroups = displayedGroups;
        if (getSelectionValues(selection, kind).size > 0) {
            const selectionWithoutKind = clearFacetSelectionKind(selection, kind);
            const coordinatesWithoutKind = getFacetKeepCoordinates(
                profileData,
                facetIndex,
                selectionWithoutKind,
            );
            availableGroups = getDisplayedFacetGroups(profileData, facetIndex, coordinatesWithoutKind);
        }

        const group = availableGroups.find(candidate => candidate.kind === kind);
        const values = [...(group?.values ?? [])];
        const availableValues = new Set(values.map(value => value.value));
        for (const value of getSelectionValues(selection, kind)) {
            if (!availableValues.has(value)) {
                values.push({ value, eventCount: 0, eventPercent: 0 });
            }
        }
        return values.length > 0 ? [{ kind, title: getFacetTitle(kind), values: values.sort(compareFacetValues) }] : [];
    });
}

export function getFacetKeepCoordinates(
    profileData: ProfileData | null,
    facetIndex: FacetIndex,
    selection: FacetSelection,
): FacetCoordinates | null {
    if (!profileData) {
        return null;
    }

    const activeFacets = getSelectedFacetKinds(selection);
    if (activeFacets.length === 0) {
        return null;
    }

    const markersByFacet = activeFacets.map(kind => groupCoordinatesByHeight(
        [...getSelectionValues(selection, kind)].flatMap(value => facetIndex.coordinates[kind]?.get(value) ?? []),
    ));

    const result: FacetCoordinates = [];
    let parentMatches = activeFacets.map(() => new Uint8Array(0));
    let fullyMatchedParents = new Uint8Array(0);

    for (let height = 0; height < facetIndex.rowCount; height++) {
        const row = profileData.rows[height];
        const currentMatches = activeFacets.map(() => new Uint8Array(row.length));
        const fullyMatchedNodes = new Uint8Array(row.length);

        for (let index = 0; index < row.length; index++) {
            const parentIndex = row[index].parentIndex;
            let isFullyMatched = true;
            for (let activeFacetIndex = 0; activeFacetIndex < activeFacets.length; activeFacetIndex++) {
                const isMatched = markersByFacet[activeFacetIndex].get(height)?.has(index) === true
                    || height > 0 && parentMatches[activeFacetIndex][parentIndex] === 1;
                currentMatches[activeFacetIndex][index] = isMatched ? 1 : 0;
                isFullyMatched &&= isMatched;
            }
            fullyMatchedNodes[index] = isFullyMatched ? 1 : 0;

            if (isFullyMatched && (height === 0 || fullyMatchedParents[parentIndex] === 0)) {
                result.push(height, index);
            }
        }

        parentMatches = currentMatches;
        fullyMatchedParents = fullyMatchedNodes;
    }

    return result;
}

// The URL stores only equality selections; task query syntax is independent of facets.
export function parseFacetSelection(value: string | null): FacetSelection {
    const selection = createEmptyFacetSelection();
    if (!value) {
        return selection;
    }
    try {
        const parsed: unknown = JSON.parse(value);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            return selection;
        }
        for (const [kind, values] of Object.entries(parsed)) {
            if (isFacetKind(kind) && Array.isArray(values) && values.every(item => typeof item === 'string')) {
                selection[kind] = new Set(values);
            }
        }
    } catch {
        // A malformed URL must not prevent opening the profile.
    }
    return selection;
}

export function serializeFacetSelection(selection: FacetSelection): string | null {
    const kinds = getSelectedFacetKinds(selection);
    return kinds.length > 0
        ? JSON.stringify(Object.fromEntries(kinds.map(kind => [kind, [...selection[kind]].sort()])))
        : null;
}
