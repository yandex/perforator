import { Blob as NodeBlob } from 'node:buffer';

import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';

import type * as ProfileJson from './json';
import { defaultPprofOptions } from './options';
import type { PprofRenderResult, PprofWorkerRenderResult, PprofWorkerRequest, PprofWorkerResponse } from './protocol';
import type * as Session from './session';


jest.mock('./json', () => {
    const actual = jest.requireActual<typeof ProfileJson>('./json');
    return { ...actual, parsePprofJson: jest.fn(actual.parsePprofJson) };
});

const { parsePprofJson } = require('./json') as typeof ProfileJson;
const { PprofSession } = require('./session') as typeof Session;


class ErrorEventStub extends Event {
    readonly message: string;
    constructor(type: string, init: ErrorEventInit) {
        super(type);
        this.message = init.message ?? '';
    }
}


class WorkerStub {
    onerror?: (event: Event) => void;
    onmessage?: (event: MessageEvent<PprofWorkerResponse>) => void;
    terminated = false;
    transferred: Transferable[] = [];
    private waiting?: (request: PprofWorkerRequest) => void;
    next() { return new Promise<PprofWorkerRequest>(resolve => { this.waiting = resolve; }); }
    postMessage(request: PprofWorkerRequest, transfer: Transferable[]) { this.transferred = transfer; this.waiting!(request); }
    reply(response: PprofWorkerResponse) { this.onmessage?.({ data: response } as MessageEvent<PprofWorkerResponse>); }
    terminate() { this.terminated = true; }
    asWorker() { return this as unknown as Worker; }
}


describe('PprofSession', () => {
    const originalFetch = globalThis.fetch;
    const originalBlob = globalThis.Blob;
    const originalErrorEvent = globalThis.ErrorEvent;
    beforeEach(() => {
        Object.assign(globalThis, { Blob: NodeBlob, ErrorEvent: ErrorEventStub });
        globalThis.fetch = jest.fn<typeof fetch>().mockResolvedValue({ ok: true, blob: async () => new Blob(['pprof']) } as Response);
    });
    afterEach(() => {
        Object.assign(globalThis, { fetch: originalFetch, Blob: originalBlob, ErrorEvent: originalErrorEvent });
        jest.mocked(parsePprofJson).mockReset().mockImplementation(jest.requireActual<typeof ProfileJson>('./json').parsePprofJson);
    });

    it('should download and parse once across option changes', async () => {
        const worker = new WorkerStub();
        const session = new PprofSession('/profile', () => worker.asWorker());
        const stages: string[] = [];
        const first = session.render(defaultPprofOptions, stage => stages.push(stage));
        expect(stages).toEqual(['loading']);
        const load = await worker.next();
        expect(stages).toEqual(['loading', 'processing']);
        expect(Object.prototype.toString.call(load.source)).toBe('[object ArrayBuffer]');
        expect(worker.transferred).toEqual([load.source]);
        worker.reply({ id: load.id, result: workerResult(100) });
        await first;

        const next = session.render({ ...defaultPprofOptions, maxDepth: 0 }, stage => stages.push(stage));
        const request = await worker.next();
        expect(stages).toEqual(['loading', 'processing', 'processing']);
        expect(request.source).toBeUndefined();
        worker.reply({ id: request.id, result: workerResult(200) });
        expect((await next).profile.rows[0][0].eventCount).toBe(200);
        expect(globalThis.fetch).toHaveBeenCalledTimes(1);
        expect(worker.terminated).toBe(false);
        session.dispose();
        expect(worker.terminated).toBe(true);
    });

    it('should cancel a render and ignore its late result while retrying the same download', async () => {
        const oldWorker = new WorkerStub();
        const newWorker = new WorkerStub();
        const createWorker = jest.fn<() => Worker>().mockReturnValueOnce(oldWorker.asWorker()).mockReturnValueOnce(newWorker.asWorker());
        const session = new PprofSession('/profile', createWorker);
        const old = session.render(defaultPprofOptions);
        const rejected = expect(old).rejects.toMatchObject({ name: 'AbortError' });
        const oldRequest = await oldWorker.next();
        session.cancel();
        await rejected;
        expect(oldWorker.terminated).toBe(true);

        const retry = session.render(defaultPprofOptions);
        const newRequest = await newWorker.next();
        oldWorker.reply({ id: oldRequest.id, result: workerResult(1) });
        newWorker.reply({ id: newRequest.id, result: workerResult(2) });
        expect((await retry).profile.rows[0][0].eventCount).toBe(2);
        expect(new Uint8Array(newRequest.source!)).toEqual(new Uint8Array(oldRequest.source!));
        expect(globalThis.fetch).toHaveBeenCalledTimes(1);
        session.dispose();
    });

    it('should decode transferred JSON without changing public result or metric ownership', async () => {
        const worker = new WorkerStub();
        const session = new PprofSession('/profile', () => worker.asWorker());
        const expected = result(123);
        expected.profile.stringTable = ['профиль 🦄'];
        const render = session.render(defaultPprofOptions);
        const request = await worker.next();
        const json = new TextEncoder().encode(JSON.stringify(expected.profile)).buffer;
        const metrics = { ...expected.metrics, jsonBytes: json.byteLength, jsonCopyMs: 2 };

        worker.reply({ id: request.id, result: { json: [json], metrics } });
        const actual = await render;

        expect(actual.profile).toEqual(expected.profile);
        expect(actual.metrics).toBe(metrics);
        expect(actual.metrics.jsonCopyMs).toBe(2);
        expect(actual.metrics.jsonParseMs).toEqual(expect.any(Number));
        session.dispose();
    });

    it('decodes split UTF-8 while rendering and waits for completion', async () => {
        const worker = new WorkerStub();
        const session = new PprofSession('/profile', () => worker.asWorker());
        const expected = result(42);
        expected.profile.stringTable = ['🦄'];
        const render = session.render(defaultPprofOptions);
        const { id } = await worker.next();
        const bytes = new TextEncoder().encode(JSON.stringify(expected.profile));
        const split = bytes.indexOf(0xf0) + 2;
        worker.reply({ id, chunk: bytes.slice(0, split).buffer });
        worker.reply({ id, chunk: bytes.slice(split).buffer });
        worker.reply({ id, result: { json: [], metrics: expected.metrics } });
        expect((await render).profile).toEqual(expected.profile);
        expect(parsePprofJson).not.toHaveBeenCalled();
        session.dispose();
    });

    it('rejects broken chunks before completion', async () => {
        const worker = new WorkerStub();
        const session = new PprofSession('/profile', () => worker.asWorker());
        const render = session.render(defaultPprofOptions);
        const { id } = await worker.next();
        worker.reply({ id, chunk: new TextEncoder().encode('{"rows":[broken],').buffer });
        await expect(render).rejects.toThrow(SyntaxError);
        expect(worker.terminated).toBe(true);
        session.dispose();
    });

    it('discards partial JSON on cancellation and ignores late chunks', async () => {
        const worker = new WorkerStub();
        const session = new PprofSession('/profile', () => worker.asWorker());
        const render = session.render(defaultPprofOptions);
        const { id } = await worker.next();
        worker.reply({ id, chunk: new TextEncoder().encode('{"rows":[').buffer });
        session.cancel();
        worker.reply({ id, chunk: new TextEncoder().encode(']}').buffer });
        await expect(render).rejects.toMatchObject({ name: 'AbortError' });
        session.dispose();
    });

    it('should reject malformed transferred JSON and retry with the downloaded profile', async () => {
        const firstWorker = new WorkerStub();
        const retryWorker = new WorkerStub();
        const factory = jest.fn<() => Worker>().mockReturnValueOnce(firstWorker.asWorker()).mockReturnValueOnce(retryWorker.asWorker());
        const session = new PprofSession('/profile', factory);
        const first = session.render(defaultPprofOptions);
        const failed = expect(first).rejects.toThrow(SyntaxError);
        const request = await firstWorker.next();
        firstWorker.reply({ id: request.id, result: { json: [new TextEncoder().encode('broken').buffer], metrics: result(0).metrics } });
        await failed;
        expect(firstWorker.terminated).toBe(true);

        const retry = session.render(defaultPprofOptions);
        const next = await retryWorker.next();
        retryWorker.reply({ id: next.id, result: workerResult(10) });
        expect((await retry).profile.rows[0][0].eventCount).toBe(10);
        expect(globalThis.fetch).toHaveBeenCalledTimes(1);
        session.dispose();
    });

    it.each(['success', 'failure'])('should ignore old parser %s after cancellation while a retry is waiting', async outcome => {
        const oldWorker = new WorkerStub();
        const newWorker = new WorkerStub();
        const factory = jest.fn<() => Worker>().mockReturnValueOnce(oldWorker.asWorker()).mockReturnValueOnce(newWorker.asWorker());
        const session = new PprofSession('/profile', factory);
        let finishParse: () => void;
        const parsing = new Promise<PprofRenderResult['profile']>((resolve, reject) => {
            finishParse = () => outcome === 'success' ? resolve(result(1).profile) : reject(new Error('old parse failed'));
        });
        jest.mocked(parsePprofJson).mockReturnValueOnce(parsing);
        const old = session.render(defaultPprofOptions);
        const rejected = expect(old).rejects.toMatchObject({ name: 'AbortError' });
        const oldRequest = await oldWorker.next();
        oldWorker.reply({ id: oldRequest.id, result: workerResult(1) });

        session.cancel();
        await rejected;
        const retry = session.render(defaultPprofOptions);
        const next = await newWorker.next();
        finishParse!();
        await Promise.resolve();
        newWorker.reply({ id: next.id, result: workerResult(2) });

        expect((await retry).profile.rows[0][0].eventCount).toBe(2);
        expect(oldWorker.terminated).toBe(true);
        expect(newWorker.terminated).toBe(false);
        session.dispose();
    });

    it('should recover from a failed worker without downloading again', async () => {
        const workers = [new WorkerStub(), new WorkerStub()];
        let index = 0;
        const session = new PprofSession('/profile', () => workers[index++].asWorker());
        const first = session.render(defaultPprofOptions);
        const failed = expect(first).rejects.toThrow('bad pprof');
        const request = await workers[0].next();
        workers[0].reply({ id: request.id, chunk: new TextEncoder().encode('{"rows":[').buffer });
        workers[0].reply({ id: request.id, error: 'bad pprof' });
        await failed;
        const retry = session.render(defaultPprofOptions);
        const next = await workers[1].next();
        workers[1].reply({ id: next.id, result: workerResult(100) });
        await retry;
        expect(globalThis.fetch).toHaveBeenCalledTimes(1);
        session.dispose();
    });

    it('transfers embedded profile and engine bytes on initialization and keeps them for retry', async () => {
        const source = new Blob(['prepared pprof']);
        const engine = new Blob(['engine']);
        const firstWorker = new WorkerStub();
        const retryWorker = new WorkerStub();
        const factory = jest.fn<() => Worker>().mockReturnValueOnce(firstWorker.asWorker()).mockReturnValueOnce(retryWorker.asWorker());
        const session = new PprofSession(source, factory, engine);
        const first = session.render(defaultPprofOptions);
        const failed = expect(first).rejects.toThrow('allocation failed');
        const load = await firstWorker.next();
        expect(new Uint8Array(load.source!)).toEqual(new Uint8Array(await source.arrayBuffer()));
        expect(new Uint8Array(load.engine!)).toEqual(new Uint8Array(await engine.arrayBuffer()));
        expect(firstWorker.transferred).toEqual([load.source, load.engine]);
        firstWorker.reply({ id: load.id, error: 'allocation failed' });
        await failed;
        const retry = session.render(defaultPprofOptions);
        const next = await retryWorker.next();
        expect(new Uint8Array(next.source!)).toEqual(new Uint8Array(load.source!));
        expect(new Uint8Array(next.engine!)).toEqual(new Uint8Array(load.engine!));
        expect(retryWorker.transferred).toEqual([next.source, next.engine]);
        retryWorker.reply({ id: next.id, result: workerResult(100) });
        await retry;
        expect(globalThis.fetch).not.toHaveBeenCalled();
        session.dispose();
    });

    it('should retain the worker failure message', async () => {
        const worker = new WorkerStub();
        const session = new PprofSession('/profile', () => worker.asWorker());
        const render = session.render(defaultPprofOptions);
        const failed = expect(render).rejects.toThrow('worker initialization failed');
        await worker.next();
        worker.onerror?.(new ErrorEvent('error', { message: 'worker initialization failed' }));
        await failed;
        expect(worker.terminated).toBe(true);
        session.dispose();
    });

    it('should reject a failed HTTP download before creating a worker', async () => {
        jest.mocked(globalThis.fetch).mockResolvedValue({ ok: false, status: 403 } as Response);
        const factory = jest.fn<() => Worker>();
        const session = new PprofSession('/profile', factory);
        await expect(session.render(defaultPprofOptions)).rejects.toThrow('HTTP 403');
        expect(factory).not.toHaveBeenCalled();
        session.dispose();
        await expect(session.render(defaultPprofOptions)).rejects.toThrow('disposed');
    });
});

function result(eventCount: number): PprofRenderResult {
    return { profile: { rows: [[{ parentIndex: -1, textId: 0, sampleCount: 1, eventCount }]],
        stringTable: ['root'], meta: { version: 1, eventType: 0, frameType: 0 } },
    metrics: { profileParseMs: 0, renderMs: 0, jsonParseMs: 0, jsonBytes: 100, wasmMemoryBytes: 1024 } };
}

function workerResult(eventCount: number): PprofWorkerRenderResult {
    const { profile, metrics } = result(eventCount);
    const json = new TextEncoder().encode(JSON.stringify(profile)).buffer;
    return { json: [json], metrics: { ...metrics, jsonBytes: json.byteLength } };
}
