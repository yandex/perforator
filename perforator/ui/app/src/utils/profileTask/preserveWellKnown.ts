import type { QueryKeys } from '#flamegraph';
import { pprofQueryKeys } from '#flamegraph/pprof/options';


type PreservedQueryKey = QueryKeys | 'facets';

const WELL_KNOWN_QUERY_PARAMS: string[] = [
    'flamegraphQuery',
    'exactMatch',
    'caseInsensitive',
    'flamegraphReverse',
    'tab',
    'flamegraphExclude',
    'leftHeavy',
    'keepOnlyFound',
    'topQuery',
    'flameBase',
    'facets',
    ...pprofQueryKeys,
] satisfies (PreservedQueryKey | typeof pprofQueryKeys[number])[];

export function preserveWellKnownQueryParams(searchParams: URLSearchParams): URLSearchParams {
    const preserved = new URLSearchParams();
    searchParams.forEach((value, key) => {
        if (WELL_KNOWN_QUERY_PARAMS.includes(key)) {
            preserved.set(key, value);
        }
    });
    return preserved;
}
