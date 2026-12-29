import { expect, it } from '@jest/globals';

import { search } from './search';


const strings = ['app::run', 'src/main.cpp:42', 'src/worker.cpp:10'];
const readString = (id?: number) => id === undefined ? '' : strings[id];
const shorten = () => 'run';
const frame = { textId: 0, parentIndex: -1, eventCount: 1, sampleCount: 1 };
const rows = [[{ ...frame, file: 1 }, { ...frame, file: 2 }]];

it('finds the same filename in compact and full views', () => {
    expect(search(readString, shorten, true, rows, /worker\.cpp/)).toEqual([0, 1]);
    expect(search(readString, shorten, false, rows, /worker\.cpp/)).toEqual([0, 1]);
});

it('excludes a filename even when the compact title matches', () => {
    expect(search(readString, shorten, true, rows, /^run$/, /main\.cpp/)).toEqual([0, 1]);
});

it('matches the shortened function name in compact view', () => {
    expect(search(readString, shorten, true, rows, /^run$/)).toEqual([0, 0, 0, 1]);
});

it('keeps a frame without a filename when excluding files in compact view', () => {
    expect(search(readString, shorten, true, [[frame]], /run/, /\.cpp/)).toEqual([0, 0]);
});

it('matches hidden names without shortening frames that already match', () => {
    const unexpectedShorten = () => {
        throw new Error('Unexpected shortening');
    };
    expect(search(readString, unexpectedShorten, true, rows, /app::/)).toEqual([0, 0, 0, 1]);
});

it('checks compact exclusions even when the full name matches', () => {
    expect(search(readString, shorten, true, rows, /app::/, /^run$/)).toEqual([]);
});
