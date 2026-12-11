import { parseChunked } from '@discoveryjs/json-ext';

import type { ProfileData } from '../models/Profile';


// Avoid materializing a single JS string for large profiles.
export const maxDirectJsonBytes = 128 * 1024 * 1024;

export async function parsePprofJson(bytes: Uint8Array): Promise<ProfileData> {
    function* chunks() {
        const decoder = new TextDecoder();
        for (let position = 0; position < bytes.byteLength; position += 64 * 1024) {
            // Keep UTF-8 state across chunks, including BOM handling.
            yield decoder.decode(bytes.subarray(position, position + 64 * 1024), { stream: true });
        }
        const tail = decoder.decode();
        if (tail) {
            yield tail;
        }
    }
    const profile: ProfileData = bytes.byteLength <= maxDirectJsonBytes
        ? JSON.parse(new TextDecoder().decode(bytes))
        : await parseChunked(chunks());
    profile.rows = profile.rows.filter(Boolean);
    return profile;
}
