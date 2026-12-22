import { afterEach, describe, expect, it, jest } from '@jest/globals';

import { defaultPprofOptions } from './options';
import type { PprofWorkerRequest, PprofWorkerResponse } from './protocol';
import { PprofRuntime } from './runtime';
import { installPprofWorker } from './worker';


describe('installPprofWorker', () => {
    const originalSelf = globalThis.self;
    afterEach(() => {
        Object.assign(globalThis, { self: originalSelf });
        jest.restoreAllMocks();
    });

    it('should transfer JSON bytes and retain the parsed source across option changes', async () => {
        const json = new TextEncoder().encode('{"rows":[]}').buffer;
        const chunks = [json.slice(0, 3), json.slice(3)];
        const result = { json: [], metrics: { profileParseMs: 0, renderMs: 1, jsonParseMs: 0,
            jsonCopyMs: 2, jsonBytes: json.byteLength, wasmMemoryBytes: 65536 } };
        const runtime = { load: jest.fn(), renderForTransfer: jest.fn(async (_options: unknown, emit: (chunk: ArrayBuffer) => void) => {
            chunks.forEach(emit);
            return result;
        }) };
        jest.spyOn(PprofRuntime, 'createFromBytes').mockResolvedValue(runtime as unknown as PprofRuntime);
        const host = {
            onmessage: undefined as ((event: MessageEvent<PprofWorkerRequest>) => Promise<void>) | undefined,
            postMessage: jest.fn<(message: PprofWorkerResponse, transfer?: Transferable[]) => void>(),
        };
        Object.assign(globalThis, { self: host });
        installPprofWorker();

        const source = new ArrayBuffer(1);
        await host.onmessage!({ data: { id: 1, source, engine: new ArrayBuffer(1), options: defaultPprofOptions } } as MessageEvent<PprofWorkerRequest>);
        await host.onmessage!({ data: { id: 2, options: defaultPprofOptions } } as MessageEvent<PprofWorkerRequest>);

        expect(host.postMessage.mock.calls.slice(-3)).toEqual([
            [{ id: 2, chunk: chunks[0] }, [chunks[0]]],
            [{ id: 2, chunk: chunks[1] }, [chunks[1]]],
            [{ id: 2, result }, []],
        ]);
        expect(result.metrics.profileParseMs).toBe(0);
        expect(result.metrics.jsonParseMs).toBe(0);
        expect(runtime.load).toHaveBeenCalledTimes(1);
        expect(runtime.load).toHaveBeenCalledWith(source);
        expect(runtime.renderForTransfer).toHaveBeenCalledTimes(2);
    });
});
