/* eslint-disable camelcase, new-cap -- These names are fixed by the native C and WASI ABIs. */
import { supportsPprofWasm, unsupportedPprofWasm } from './capabilities';
import { MergeOptions } from './generated/merge_options';
import { RenderOptions } from './generated/render_options';
import { parsePprofJson } from './json';
import type { PprofLabelLayer, PprofRenderOptions } from './options';
import { validatePprofOptions } from './options';
import type { PprofRenderResult, PprofWorkerRenderResult } from './protocol';


const layerKeys: Record<PprofLabelLayer, string[]> = {
    container: ['workload'],
    process: ['pid', 'process_comm'],
    thread: ['thread_comm', 'comm'],
};

type Pointer = number;
interface NativeExports {
    memory: WebAssembly.Memory;
    __wasm_call_ctors: () => void;
    malloc: (size: number) => Pointer;
    free: (pointer: Pointer) => void;
    PerforatorProfileParsePProf: (data: Pointer, size: number, result: Pointer) => Pointer;
    PerforatorProfileDispose: (profile: Pointer) => void;
    PerforatorWasmRenderStream?: (
        profile: Pointer, merge: Pointer, mergeSize: number, render: Pointer, renderSize: number,
    ) => Pointer;
    // Older embedded engines return one native string.
    PerforatorWasmRenderWithOptions: (
        profile: Pointer, merge: Pointer, mergeSize: number, render: Pointer, renderSize: number, result: Pointer,
    ) => Pointer;
    PerforatorStringData: (string: Pointer) => Pointer;
    PerforatorStringSize: (string: Pointer) => number;
    PerforatorStringDispose: (string: Pointer) => void;
    PerforatorErrorString: (error: Pointer) => Pointer;
    PerforatorErrorDispose: (error: Pointer) => void;
}

function offset(pointer: Pointer): number {
    // WASM i32 results are signed in JS; addresses above 2 GiB are unsigned.
    // eslint-disable-next-line no-bitwise -- Preserve the unsigned WASM32 address bits.
    return pointer >>> 0;
}

/** The only OS services used by this standalone, single-threaded module. */
function runtimeImports(memory: () => WebAssembly.Memory): WebAssembly.Imports {
    const view = () => new DataView(memory().buffer);
    return {
        env: {
            // All views below are recreated after native calls, including growth.
            emscripten_notify_memory_growth: () => {},
        },
        wasi_snapshot_preview1: {
            clock_time_get: (clock: number, _precision: bigint, result: Pointer) => {
                if (clock !== 0 && clock !== 1) {
                    return 28; // EINVAL
                }
                const ns = clock === 0 ? BigInt(Date.now()) * 1_000_000n : BigInt(Math.trunc(performance.now() * 1_000_000));
                view().setBigUint64(offset(result), ns, true);
                return 0;
            },
            environ_sizes_get: (count: Pointer, size: Pointer) => {
                view().setUint32(offset(count), 0, true);
                view().setUint32(offset(size), 0, true);
                return 0;
            },
            environ_get: () => 0, // The browser module has an empty environment.
            fd_write: (fd: number, vectors: Pointer, count: number, written: Pointer) => {
                if (fd !== 1 && fd !== 2) {
                    return 8; // EBADF: no files are opened by this module.
                }
                let total = 0;
                const decoder = new TextDecoder();
                for (let i = 0; i < offset(count); ++i) {
                    const item = offset(vectors) + i * 8;
                    const start = view().getUint32(item, true);
                    const size = view().getUint32(item + 4, true);
                    const text = decoder.decode(new Uint8Array(memory().buffer, start, size));
                    console.info('[Perforator WASM]', text);
                    total += size;
                }
                view().setUint32(offset(written), total, true);
                return 0;
            },
            fd_close: () => 8, // EBADF
            fd_seek: () => 70, // ESPIPE: stdout/stderr are not seekable.
            proc_exit: (code: number) => { throw new Error(`The native profile engine exited with code ${code}.`); },
        },
    };
}

export class PprofRuntime {
    static async create(url: string): Promise<PprofRuntime> {
        if (!supportsPprofWasm()) {
            throw new Error(unsupportedPprofWasm);
        }
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Could not load the profile engine: HTTP ${response.status}.`);
        }
        return PprofRuntime.createFromBytes(await response.arrayBuffer());
    }

    static async createFromBytes(bytes: ArrayBuffer): Promise<PprofRuntime> {
        if (!supportsPprofWasm()) {
            throw new Error(unsupportedPprofWasm);
        }
        let module: WebAssembly.Module;
        try {
            module = await WebAssembly.compile(bytes);
        } catch (error) {
            throw new Error(`Could not compile the profile engine: ${String(error)}`);
        }
        // Native callbacks run only after instantiation, starting with the constructors.
        // eslint-disable-next-line @typescript-eslint/no-use-before-define
        const imports = runtimeImports(() => runtime.native.memory);
        // eslint-disable-next-line @typescript-eslint/no-use-before-define
        imports.env.writeJson = (ptr: Pointer, size: number) => runtime.writeJson(ptr, size);
        for (const item of WebAssembly.Module.imports(module)) {
            if (item.kind !== 'function' || typeof imports[item.module]?.[item.name] !== 'function') {
                throw new Error(`Unsupported profile engine import: ${item.module}.${item.name}.`);
            }
        }
        const instance = await WebAssembly.instantiate(module, imports);
        const native = instance.exports as unknown as NativeExports;
        const runtime = new PprofRuntime(native);
        native.__wasm_call_ctors();
        return runtime;
    }

    private profile: Pointer = 0;
    private readonly native: NativeExports;

    private emit?: (chunk: ArrayBuffer) => void;
    private copyMs = 0;

    private constructor(native: NativeExports) {
        this.native = native;
    }

    load(source: ArrayBuffer): void {
        if (this.profile !== 0) {
            throw new Error('A profile is already loaded.');
        }
        const input = this.allocate(Math.max(1, source.byteLength));
        let result = 0;
        try {
            result = this.allocate(4);
            new Uint8Array(this.native.memory.buffer, offset(input), source.byteLength).set(new Uint8Array(source));
            this.check(this.native.PerforatorProfileParsePProf(input, source.byteLength, result));
            this.profile = new DataView(this.native.memory.buffer).getUint32(offset(result), true);
        } finally {
            this.native.free(result);
            this.native.free(input);
        }
    }

    async render(options: PprofRenderOptions): Promise<PprofRenderResult> {
        const { json, metrics } = await this.renderForTransfer(options);
        const started = performance.now();
        const profile = await parsePprofJson(json);
        return { profile, metrics: { ...metrics, jsonParseMs: performance.now() - started } };
    }

    dispose(): void {
        if (this.profile !== 0) {
            this.native.PerforatorProfileDispose(this.profile);
            this.profile = 0;
        }
    }

    async renderForTransfer(options: PprofRenderOptions, onChunk?: (chunk: ArrayBuffer) => void): Promise<PprofWorkerRenderResult> {
        validatePprofOptions(options);
        if (this.profile === 0) {
            throw new Error('No profile is loaded.');
        }
        const started = performance.now();
        const hidden = options.hiddenLabelLayers ?? [];
        const mergeBytes = MergeOptions.encode(hidden.length ? {
            labelFilter: { keysHide: hidden.flatMap(layer => layerKeys[layer]) },
        } : {}).finish();
        const renderBytes = RenderOptions.encode(options).finish();
        // One allocation for the result pointer and two independent protobuf messages.
        const result = this.allocate(4 + mergeBytes.length + renderBytes.length);
        let json = 0;
        try {
            const bytes = new Uint8Array(this.native.memory.buffer);
            const mergePtr = offset(result) + 4;
            const renderPtr = mergePtr + mergeBytes.length;
            bytes.set(mergeBytes, mergePtr);
            bytes.set(renderBytes, renderPtr);
            const args = [this.profile, mergePtr, mergeBytes.length, renderPtr, renderBytes.length] as const;
            const chunks: ArrayBuffer[] = [];
            let jsonBytes = 0;
            this.emit = chunk => {
                // Transfer detaches the buffer synchronously.
                jsonBytes += chunk.byteLength;
                if (onChunk && this.native.PerforatorWasmRenderStream) {
                    onChunk(chunk);
                } else {
                    chunks.push(chunk);
                }
            };
            this.copyMs = 0;
            if (this.native.PerforatorWasmRenderStream) {
                this.check(this.native.PerforatorWasmRenderStream(...args));
            } else {
                this.check(this.native.PerforatorWasmRenderWithOptions(...args, result));
                json = new DataView(this.native.memory.buffer).getUint32(offset(result), true);
                if (!this.writeJson(this.native.PerforatorStringData(json), this.native.PerforatorStringSize(json))) {
                    throw new Error('Failed to copy profile JSON to the host');
                }
            }
            const renderMs = performance.now() - started - this.copyMs;
            return {
                json: chunks,
                metrics: { profileParseMs: 0, renderMs, jsonParseMs: 0, jsonCopyMs: this.copyMs,
                    jsonBytes, wasmMemoryBytes: this.native.memory.buffer.byteLength },
            };
        } finally {
            this.emit = undefined;
            if (json !== 0) {
                this.native.PerforatorStringDispose(json);
            }
            this.native.free(result);
        }
    }

    private writeJson(ptr: Pointer, size: number): number {
        if (!this.emit) {
            return 0;
        }
        const start = performance.now();
        try {
            // The renderer reuses its buffer, and memory growth invalidates views.
            const bytes = new Uint8Array(this.native.memory.buffer, offset(ptr), offset(size));
            this.emit(bytes.slice().buffer);
            this.copyMs += performance.now() - start;
            return 1;
        } catch {
            // Return through C++ so the renderer can unwind its native allocations.
            return 0;
        }
    }

    private allocate(size: number): Pointer {
        if (size > 0xffffffff) {
            throw new Error('The profile exceeds the WASM32 address space.');
        }
        const pointer = this.native.malloc(size);
        if (pointer === 0) {
            throw new Error('The profile engine could not allocate memory.');
        }
        return pointer;
    }

    private check(error: Pointer): void {
        if (error === 0) {
            return;
        }
        try {
            const start = offset(this.native.PerforatorErrorString(error));
            const bytes = new Uint8Array(this.native.memory.buffer);
            const end = bytes.indexOf(0, start);
            throw new Error(new TextDecoder().decode(bytes.subarray(start, end < 0 ? undefined : end)));
        } finally {
            this.native.PerforatorErrorDispose(error);
        }
    }

}
