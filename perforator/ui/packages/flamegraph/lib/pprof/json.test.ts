import type * as JsonExt from '@discoveryjs/json-ext';
import { afterEach, describe, expect, it, jest } from '@jest/globals';

import type * as ProfileJson from './json';


jest.mock('@discoveryjs/json-ext', () => {
    const actual = jest.requireActual<typeof JsonExt>('@discoveryjs/json-ext');
    return { ...actual, parseChunked: jest.fn(actual.parseChunked) };
});

const { parseChunked } = require('@discoveryjs/json-ext') as typeof JsonExt;
const { maxDirectJsonBytes, parsePprofJson } = require('./json') as typeof ProfileJson;


describe('parsePprofJson', () => {
    afterEach(() => jest.clearAllMocks());

    it('should preserve escaped and Unicode names while compacting native null rows', async () => {
        const profile = { rows: [null, [{ parentIndex: -1, textId: 0, sampleCount: 1, eventCount: 2 }]],
            stringTable: ['профиль 🦄 "quoted"\nline\u0000'], meta: { version: 1, eventType: 0, frameType: 0 } };

        const parsed = await parsePprofJson(Array.from(new TextEncoder().encode(JSON.stringify(profile)), byte => Uint8Array.of(byte).buffer));

        expect(parsed).toEqual({ ...profile, rows: profile.rows.filter(Boolean) });
        expect(parseChunked).not.toHaveBeenCalled();
    });

    it('should preserve profile data across the parser switch and UTF-8 chunk boundaries', async () => {
        const encoder = new TextEncoder();
        const chunkSize = 64 * 1024;
        const start = '{"rows":[null,[{"parentIndex":-1,"textId":0,"sampleCount":1,"eventCount":2}]],"stringTable":["';
        const name = 'x'.repeat(chunkSize - start.length - 1) + '🦄' +
            'x'.repeat(chunkSize - 3) + '\ufeff"\n';
        const escapedName = JSON.stringify(name);
        const json = encoder.encode(start + escapedName.slice(1) + '],"meta":{"version":2,"eventType":0,"frameType":0}}');
        const bytes = new Uint8Array(maxDirectJsonBytes + 1).fill(32);
        bytes.set(json);

        const direct = await parsePprofJson([bytes.slice(0, maxDirectJsonBytes).buffer]);
        expect(direct).toEqual({ rows: [[{ parentIndex: -1, textId: 0, sampleCount: 1, eventCount: 2 }]],
            stringTable: [name], meta: { version: 2, eventType: 0, frameType: 0 } });
        expect(parseChunked).not.toHaveBeenCalled();
        await expect(parsePprofJson([bytes.buffer])).resolves.toEqual(direct);
        expect(parseChunked).toHaveBeenCalledTimes(1);
    });

    it('should report invalid JSON rather than returning a partial profile', async () => {
        await expect(parsePprofJson([new TextEncoder().encode('{"rows":[').buffer])).rejects.toThrow(SyntaxError);
    });
});
