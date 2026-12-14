import type { DenselyPackedCoordinates } from './densely-packed';
import { getDenseH, getDenseI, getDenseLength, pushDenseCoord } from './densely-packed';
import type { ProfileData } from './models/Profile';


export function groupCoordinatesByHeight(coordinates: DenselyPackedCoordinates): Map<number, Set<number>> {
    const result = new Map<number, Set<number>>();

    for (let n = 0; n < getDenseLength(coordinates); n++) {
        const height = getDenseH(coordinates, n);
        const index = getDenseI(coordinates, n);
        const row = result.get(height) ?? new Set<number>();
        row.add(index);
        result.set(height, row);
    }

    return result;
}

/**
 * Intersects two subtree filters and returns the deepest comparable anchors.
 * An anchor keeps its ancestors and its entire subtree, so two anchors overlap
 * only when one of them is an ancestor of the other one.
 */
export function intersectKeepCoordinates(
    rows: ProfileData['rows'],
    first: DenselyPackedCoordinates | null,
    second: DenselyPackedCoordinates | null,
): DenselyPackedCoordinates | null {
    if (first === null) {
        return second;
    }
    if (second === null) {
        return first;
    }

    const firstByHeight = groupCoordinatesByHeight(first);
    const secondByHeight = groupCoordinatesByHeight(second);
    const result: DenselyPackedCoordinates = [];
    let firstAncestors = new Uint8Array(0);
    let secondAncestors = new Uint8Array(0);

    for (let height = 0; height < rows.length; height++) {
        const row = rows[height];
        const firstInRow = firstByHeight.get(height);
        const secondInRow = secondByHeight.get(height);
        const currentFirstAncestors = new Uint8Array(row.length);
        const currentSecondAncestors = new Uint8Array(row.length);

        for (let index = 0; index < row.length; index++) {
            const parentIndex = row[index].parentIndex;
            const isFirstAnchor = firstInRow?.has(index) ?? false;
            const isSecondAnchor = secondInRow?.has(index) ?? false;
            const hasFirstAncestor = isFirstAnchor || (height > 0 && firstAncestors[parentIndex] === 1);
            const hasSecondAncestor = isSecondAnchor || (height > 0 && secondAncestors[parentIndex] === 1);

            currentFirstAncestors[index] = hasFirstAncestor ? 1 : 0;
            currentSecondAncestors[index] = hasSecondAncestor ? 1 : 0;

            if ((isFirstAnchor && hasSecondAncestor) || (isSecondAnchor && hasFirstAncestor)) {
                pushDenseCoord(result, height, index);
            }
        }

        firstAncestors = currentFirstAncestors;
        secondAncestors = currentSecondAncestors;
    }

    return result;
}
