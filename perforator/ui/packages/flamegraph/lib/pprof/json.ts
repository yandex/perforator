import { parseChunked } from '@discoveryjs/json-ext';

import type { ProfileData } from '../models/Profile';


// Avoid materializing a single JS string for large profiles.
export const maxDirectJsonBytes = 128 * 1024 * 1024;

export async function parsePprofJson(buffers: ArrayBuffer[]): Promise<ProfileData> {
    function* chunks() {
        const decoder = new TextDecoder();
        for (const buffer of buffers) {
            yield* decode(decoder, buffer);
        }
        yield decoder.decode();
    }
    const size = buffers.reduce((sum, buffer) => sum + buffer.byteLength, 0);
    const profile: ProfileData = size <= maxDirectJsonBytes
        ? JSON.parse(buffers.length === 1 ? new TextDecoder().decode(buffers[0]) : Array.from(chunks()).join(''))
        : await parseChunked(chunks());
    profile.rows = profile.rows.filter(Boolean);
    return profile;
}

function* decode(decoder: TextDecoder, buffer: ArrayBuffer) {
    const bytes = new Uint8Array(buffer);
    for (let position = 0; position < bytes.byteLength; position += 64 * 1024) {
        yield decoder.decode(bytes.subarray(position, position + 64 * 1024), { stream: true });
    }
}

export function startJsonStream() {
    let controller: ReadableStreamDefaultController<ArrayBuffer>;
    const reader = new ReadableStream<ArrayBuffer>({
        start(stream) {
            controller = stream;
        },
    }).getReader();
    let parseMs = 0;

    async function* chunks() {
        const decoder = new TextDecoder();
        for (;;) {
            const { done, value } = await reader.read();
            if (done) {
                break;
            }
            // Exclude time waiting for the worker from the parsing metric.
            const started = performance.now();
            yield* decode(decoder, value);
            parseMs += performance.now() - started;
        }
        yield decoder.decode();
    }

    const result = parseChunked(chunks()).then((profile: ProfileData) => ({
        profile: { ...profile, rows: profile.rows.filter(Boolean) },
        parseMs,
    }));
    return {
        push: (chunk: ArrayBuffer) => controller.enqueue(chunk),
        abort: (error: Error) => controller.error(error),
        finish() {
            controller.close();
            return result;
        },
        result,
    };
}
