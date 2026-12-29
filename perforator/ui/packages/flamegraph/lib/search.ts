import type { DenselyPackedCoordinates } from './densely-packed';
import { pushDenseCoord } from './densely-packed';
import type { FormatNode, ProfileData } from './models/Profile';
import type { ReadString, StringModifier } from './node-title';
import { getNodeTitleFull } from './node-title';


// TODO replace with RegExp.escape once ES2025 is adopted by typescript and babel
export function escapeRegex(str: string) {
    return str.replace(/[/\-\\^$*+?.()|[\]{}]/g, '\\$&');
}

export function makeTestFn(query: RegExp | undefined, caseInsensitive = false) {
    if (typeof query === 'object' && query instanceof RegExp) {
        if (caseInsensitive && !query.flags.includes('i')) {
            return (str: string) => new RegExp(query.source, query.flags + 'i').test(str);
        }
        return (str: string) => query.test(str);
    }
    return () => false;
}

export function createNodeMatcher(
    readString: ReadString,
    shorten: StringModifier,
    compact: boolean,
    query: RegExp,
    excludeQuery?: RegExp | null,
    caseInsensitive = false,
) {
    const test = makeTestFn(query, caseInsensitive);
    const exclude = excludeQuery && makeTestFn(excludeQuery, caseInsensitive);

    return (node: Pick<FormatNode, 'kind' | 'textId' | 'file' | 'inlined'>, displayedTitle?: string) => {
        const fullTitle = compact || displayedTitle === undefined
            ? getNodeTitleFull(readString, shorten, false, node)
            : displayedTitle;
        if (exclude?.(fullTitle)) {
            return false;
        }
        const matched = test(fullTitle);
        if (!compact || (matched && !exclude)) {
            return matched;
        }
        const shortTitle = displayedTitle ?? getNodeTitleFull(readString, shorten, true, node);
        return (matched || test(shortTitle)) && !exclude?.(shortTitle);
    };
}

export function search(readString: ReadString, shorten: StringModifier, shouldShorten: boolean, rows: ProfileData['rows'], query: RegExp, excludeQuery?: RegExp, caseInsensitive = false): DenselyPackedCoordinates {
    const res: DenselyPackedCoordinates = [];
    const matches = createNodeMatcher(readString, shorten, shouldShorten, query, excludeQuery, caseInsensitive);

    for (let h = 0; h < rows.length; h++) {
        for (let i = 0; i < rows[h].length; i++) {
            const node = rows[h][i];
            if (matches(node)) {
                pushDenseCoord(res, h, i);
            }
        }
    }

    return res;
}
