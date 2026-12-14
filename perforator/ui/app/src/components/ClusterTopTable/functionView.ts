import type { ClusterTopQueryKey } from 'src/generated/perforator/proto/perforator/perforator';


export type Build = Pick<ClusterTopQueryKey, 'BuildID' | 'CommitID' | 'BinaryPath'>;

export interface FunctionView {
    tab: 'services' | 'builds';
    openBinaries?: string[];
    openBuilds?: Build[];
}

export const servicesView: FunctionView = { tab: 'services' };

export function buildKey(build: Build) {
    return JSON.stringify([build.BuildID || '', build.CommitID || '', build.BinaryPath || '']);
}

export function readFunctionView(params: URLSearchParams): FunctionView {
    const tab = params.get('view') === 'services' ? 'services' : 'builds';
    const openBinaries = new Set(params.getAll('open_binary'));
    const builds = new Map<string, Build>();
    for (const encoded of params.getAll('open_build')) {
        try {
            const fields: unknown = JSON.parse(encoded);
            if (Array.isArray(fields) && fields.length === 3 && fields.every(field => typeof field === 'string')) {
                const [BuildID, CommitID, BinaryPath] = fields;
                const build = { BuildID, CommitID, BinaryPath };
                builds.set(buildKey(build), build);
            }
        } catch {
            // Ignore malformed or legacy empty values.
        }
    }
    return { tab, openBinaries: [...openBinaries], openBuilds: [...builds.values()] };
}

export function writeFunctionView(params: URLSearchParams, view: FunctionView) {
    const next = new URLSearchParams(params);
    next.set('view', view.tab);
    next.delete('open_binary');
    for (const path of view.openBinaries ?? []) {
        next.append('open_binary', path);
    }
    next.delete('open_build');
    for (const build of view.openBuilds ?? []) {
        next.append('open_build', buildKey(build));
    }
    return next;
}
