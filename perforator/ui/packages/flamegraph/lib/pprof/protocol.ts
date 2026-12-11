import type { ProfileData } from '../models/Profile';

import type { PprofRenderOptions } from './options';


export interface PprofWorkerRequest {
    id: number;
    source?: ArrayBuffer;
    engine?: ArrayBuffer;
    options: PprofRenderOptions;
}

export interface PprofRenderMetrics {
    profileParseMs: number;
    renderMs: number;
    jsonParseMs: number;
    /** Copying native JSON bytes for transferable Worker delivery, before receiver parsing. */
    jsonCopyMs?: number;
    jsonBytes: number;
    wasmMemoryBytes: number;
}

export interface PprofRenderResult {
    profile: ProfileData;
    metrics: PprofRenderMetrics;
}

export interface PprofWorkerRenderResult {
    json: ArrayBuffer;
    metrics: PprofRenderMetrics;
}

export type PprofWorkerResponse =
    | { id: number; result: PprofWorkerRenderResult }
    | { id: number; error: string };
