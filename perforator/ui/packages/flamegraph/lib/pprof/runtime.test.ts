import { afterEach, describe, expect, it, jest } from '@jest/globals';

import { MergeOptions } from './generated/merge_options';
import { RenderOptions } from './generated/render_options';
import { maxDirectJsonBytes } from './json';
import type { PprofLabelLayer } from './options';
import { defaultPprofOptions } from './options';
import type * as Runtime from './runtime';


const { PprofRuntime } = require('./runtime') as typeof Runtime;


const outputBytes = new TextEncoder().encode('{"rows":[]}');


describe('PprofRuntime initialization', () => {
    const originalFetch = globalThis.fetch;
    afterEach(() => {
        globalThis.fetch = originalFetch;
        jest.restoreAllMocks();
    });

    it('reports allocation failure before parsing and leaves the runtime reusable', async () => {
        const memory = new WebAssembly.Memory({ initial: 1 });
        const native = {
            memory,
            // eslint-disable-next-line camelcase -- Native export name.
            __wasm_call_ctors: jest.fn(),
            malloc: jest.fn<() => number>().mockReturnValueOnce(0).mockReturnValue(8),
            free: jest.fn(),
            PerforatorProfileParsePProf: jest.fn<() => number>().mockReturnValue(0),
        };
        jest.spyOn(WebAssembly, 'compile').mockResolvedValue({} as WebAssembly.Module);
        jest.spyOn(WebAssembly.Module, 'imports').mockReturnValue([]);
        jest.spyOn(WebAssembly, 'instantiate').mockResolvedValue({ exports: native } as unknown as WebAssembly.Instance);
        const runtime = await PprofRuntime.createFromBytes(new ArrayBuffer(0));
        expect(() => runtime.load(new ArrayBuffer(1))).toThrow('The profile engine could not allocate memory.');
        expect(native.PerforatorProfileParsePProf).not.toHaveBeenCalled();
        expect(() => runtime.load(new ArrayBuffer(1))).not.toThrow();
        expect(native.PerforatorProfileParsePProf).toHaveBeenCalledTimes(1);
    });

    it('reports an invalid module as a compile failure rather than an unsupported browser', async () => {
        globalThis.fetch = jest.fn<typeof fetch>().mockResolvedValue({
            ok: true,
            arrayBuffer: async () => new ArrayBuffer(0),
        } as Response);
        jest.spyOn(WebAssembly, 'compile').mockRejectedValue(new Error('invalid module'));
        await expect(PprofRuntime.create('/profile.wasm')).rejects.toThrow('Could not compile the profile engine: Error: invalid module');
    });

    it.each([0, 1, 2, 3, 4, 5, 6, 7])('encodes hidden layer combination %i to the native renderer using the loaded profile', async mask => {
        const { runtime, native } = await renderingRuntime();
        const layers: PprofLabelLayer[] = ['container', 'process', 'thread'];
        // eslint-disable-next-line no-bitwise -- Exercise every combination of the three independent flags.
        const flags = layers.map((_, index) => Number(Boolean(mask & (1 << index))));
        const hiddenLabelLayers = layers.filter((_, index) => flags[index]);
        runtime.load(new ArrayBuffer(1));
        await runtime.render(defaultPprofOptions);
        await runtime.render({ ...defaultPprofOptions, showFileNames: false, showLineNumbers: true, hiddenLabelLayers });
        const [profile, mergePtr, mergeSize, renderPtr, renderSize, result] = native.PerforatorWasmRenderWithOptions.mock.calls[1];
        expect(profile).toBe(64);
        expect(result).toBe(8);
        expect(new Uint8Array(native.memory.buffer, renderPtr, renderSize)).toEqual(RenderOptions.encode({
            maxDepth: 256, minWeight: 1e-10, showFileNames: false, showLineNumbers: true,
        }).finish());
        const keysHide = [
            ...(flags[0] ? ['workload'] : []),
            ...(flags[1] ? ['pid', 'process_comm'] : []),
            ...(flags[2] ? ['thread_comm', 'comm'] : []),
        ];
        expect(new Uint8Array(native.memory.buffer, mergePtr, mergeSize)).toEqual(
            MergeOptions.encode(mask ? { labelFilter: { keysHide } } : {}).finish(),
        );
        expect(native.PerforatorProfileParsePProf).toHaveBeenCalledTimes(1);
        expect(native.PerforatorStringDispose).toHaveBeenCalledTimes(2);
    });

    it('passes two empty protobufs when every field matches the native default', async () => {
        const { runtime, native } = await renderingRuntime();
        runtime.load(new ArrayBuffer(1));
        await runtime.render({ ...defaultPprofOptions, maxDepth: 0, minWeight: 0 });
        expect(native.PerforatorWasmRenderWithOptions).toHaveBeenCalledWith(64, expect.any(Number), 0, expect.any(Number), 0, 8);
    });

    it('copies streamed chunks before buffer reuse and memory growth and resets them on retry', async () => {
        const { runtime, native } = await renderingRuntime();
        runtime.load(new ArrayBuffer(1));
        const imports = jest.mocked(WebAssembly.instantiate).mock.calls[0][1]!;
        const write = imports.env.writeJson as (ptr: number, size: number) => number;
        const emit = (text: string) => {
            const bytes = new TextEncoder().encode(text);
            new Uint8Array(native.memory.buffer, 128, bytes.length).set(bytes);
            expect(write(128, bytes.length)).toBe(1);
        };
        let fail = true;
        Object.assign(native, {
            PerforatorWasmRenderStream: () => {
                emit('{"rows":');
                if (fail) {
                    throw new Error('test failure');
                }
                native.memory.grow(1);
                emit('[]}');
                return 0;
            },
        });
        await expect(runtime.render(defaultPprofOptions)).rejects.toThrow('test failure');
        fail = false;
        const output = await runtime.renderForTransfer(defaultPprofOptions);
        expect(output.json).toHaveLength(2);
        const transferred: ArrayBuffer[] = [];
        const streamed = await runtime.renderForTransfer(defaultPprofOptions, chunk => {
            transferred.push(structuredClone(chunk, { transfer: [chunk] }));
        });
        expect(streamed.json).toEqual([]);
        expect(streamed.metrics.jsonBytes).toBe(outputBytes.length);
        expect(transferred).toEqual(output.json);
        expect(output.metrics.jsonBytes).toBe(outputBytes.length);
        expect(native.PerforatorWasmRenderWithOptions).not.toHaveBeenCalled();
        expect(native.PerforatorStringDispose).not.toHaveBeenCalled();
        await expect(runtime.render(defaultPprofOptions)).resolves.toMatchObject({ profile: { rows: [] } });
    });

    it('keeps transferable JSON alive after native output disposal without exposing WASM memory', async () => {
        const { runtime, native } = await renderingRuntime();
        runtime.load(new ArrayBuffer(1));
        native.PerforatorStringDispose.mockImplementation(() => {
            new Uint8Array(native.memory.buffer, 128, outputBytes.length).fill(0);
        });

        const output = await runtime.renderForTransfer(defaultPprofOptions);

        expect(JSON.parse(new TextDecoder().decode(output.json[0]))).toEqual({ rows: [] });
        expect(output.json[0]).not.toBe(native.memory.buffer);
        expect(output.metrics.jsonBytes).toBe(outputBytes.length);
        expect(output.metrics.jsonCopyMs).toEqual(expect.any(Number));
        expect(output.metrics.jsonParseMs).toBe(0);
        expect(native.PerforatorStringDispose).toHaveBeenCalledTimes(1);
    });

    it('disposes native output when JSON parsing fails and remains reusable', async () => {
        const { runtime, native } = await renderingRuntime();
        runtime.load(new ArrayBuffer(1));
        new Uint8Array(native.memory.buffer, 128, outputBytes.length).fill(0);

        await expect(runtime.render(defaultPprofOptions)).rejects.toThrow(SyntaxError);
        expect(native.PerforatorStringDispose).toHaveBeenCalledTimes(1);

        new Uint8Array(native.memory.buffer, 128, outputBytes.length).set(outputBytes);
        await expect(runtime.render(defaultPprofOptions)).resolves.toMatchObject({ profile: { rows: [] } });
        expect(native.PerforatorStringDispose).toHaveBeenCalledTimes(2);
    });

    it('returns transferable bytes without parsing JSON above the direct parse limit', async () => {
        const { runtime, native } = await renderingRuntime();
        runtime.load(new ArrayBuffer(1));
        const size = maxDirectJsonBytes + 1;
        native.memory.grow(Math.ceil((128 + size) / 65536) - 1);
        jest.spyOn(native, 'PerforatorStringSize').mockReturnValue(size);

        const output = await runtime.renderForTransfer(defaultPprofOptions);

        expect(output.json[0].byteLength).toBe(size);
        expect(output.json[0]).not.toBe(native.memory.buffer);
        expect(output.metrics).toMatchObject({ jsonBytes: size, jsonParseMs: 0, jsonCopyMs: expect.any(Number) });
        expect(native.PerforatorStringDispose).toHaveBeenCalledTimes(1);
    });
});

async function renderingRuntime() {
    const memory = new WebAssembly.Memory({ initial: 1 });
    new Uint8Array(memory.buffer, 128, outputBytes.length).set(outputBytes);
    const render = jest.fn<(...args: number[]) => number>().mockImplementation((...args) => {
        new DataView(memory.buffer).setUint32(args[args.length - 1], 96, true);
        return 0;
    });
    const native = {
        memory,
        // eslint-disable-next-line camelcase -- Native export name.
        __wasm_call_ctors: jest.fn(),
        malloc: jest.fn<() => number>().mockReturnValue(8),
        free: jest.fn(),
        PerforatorProfileParsePProf: jest.fn<(input: number, size: number, result: number) => number>()
            .mockImplementation((_input, _size, result) => {
                new DataView(memory.buffer).setUint32(result, 64, true);
                return 0;
            }),
        PerforatorWasmRenderWithOptions: render,
        PerforatorStringData: () => 128,
        PerforatorStringSize: () => outputBytes.length,
        PerforatorStringDispose: jest.fn<() => void>(),
    };
    jest.spyOn(WebAssembly, 'compile').mockResolvedValue({} as WebAssembly.Module);
    jest.spyOn(WebAssembly.Module, 'imports').mockReturnValue([]);
    jest.spyOn(WebAssembly, 'instantiate').mockResolvedValue({ exports: native } as unknown as WebAssembly.Instance);
    return { runtime: await PprofRuntime.createFromBytes(new ArrayBuffer(0)), native };
}
