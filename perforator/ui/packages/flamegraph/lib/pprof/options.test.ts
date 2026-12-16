import { describe, expect, it } from '@jest/globals';

import type { PprofLabelLayer } from './options';
import { defaultPprofOptions, pprofOptionsKey, readPprofOptions, validatePprofOptions, writePprofOptions } from './options';


describe('pprof render options', () => {
    it('should use the current UI defaults', () => {
        expect(readPprofOptions(new URLSearchParams())).toEqual(defaultPprofOptions);
        expect(String(writePprofOptions(new URLSearchParams('tab=top&maxDepth=5&lineNumbers=true'), defaultPprofOptions)))
            .toBe('tab=top');
    });

    it.each([
        { maxDepth: 0, minWeight: 0, showFileNames: false, showLineNumbers: true },
        { maxDepth: 0xffffffff, minWeight: 1, showFileNames: true, showLineNumbers: false },
        { maxDepth: 256, minWeight: 1e-10, showFileNames: true, showLineNumbers: true },
    ])('should restore serialized settings %j', options => {
        const query = writePprofOptions(new URLSearchParams('flamegraphQuery=work'), options);
        expect(readPprofOptions(query)).toEqual(options);
        expect(query.get('flamegraphQuery')).toBe('work');
    });

    it.each(['maxDepth=-1', 'maxDepth=1.5', 'maxDepth=4294967296', 'maxDepth=',
        'minWeight=NaN', 'minWeight=Infinity', 'minWeight=-0.1', 'minWeight=1.1',
        'lineNumbers=yes', 'showFileNames=1'])('should reject invalid settings %s', value => {
        expect(() => readPprofOptions(new URLSearchParams(value))).toThrow();
    });

    it('canonicalizes hidden layers in the URL and render key', () => {
        const hiddenLabelLayers: PprofLabelLayer[] = ['thread', 'container', 'thread'];
        const options = { ...defaultPprofOptions, hiddenLabelLayers };
        const query = writePprofOptions(new URLSearchParams('tab=top'), options);
        expect(query.get('hiddenLabelLayers')).toBe('container,thread');
        expect(readPprofOptions(query).hiddenLabelLayers).toEqual(['container', 'thread']);
        expect(readPprofOptions(new URLSearchParams('hiddenLabelLayers=thread,process,container,process')).hiddenLabelLayers)
            .toEqual(['container', 'process', 'thread']);
        expect(pprofOptionsKey(options)).toBe(pprofOptionsKey({ ...options, hiddenLabelLayers: ['container', 'thread'] }));
        expect(pprofOptionsKey(options)).not.toBe(pprofOptionsKey(defaultPprofOptions));
    });

    it('treats absent and empty hidden layers as the same render and clears their URL parameter', () => {
        expect(pprofOptionsKey({ ...defaultPprofOptions, hiddenLabelLayers: [] })).toBe(pprofOptionsKey(defaultPprofOptions));
        expect(readPprofOptions(new URLSearchParams('hiddenLabelLayers='))).toEqual(defaultPprofOptions);
        expect(String(writePprofOptions(new URLSearchParams('hiddenLabelLayers=container'),
            { ...defaultPprofOptions, hiddenLabelLayers: [] }))).toBe('');
    });

    it.each(['containers', 'container,unknown', 'container,', ' container', 'CONTAINER'])('rejects invalid hidden layers %s', value => {
        expect(() => readPprofOptions(new URLSearchParams({ hiddenLabelLayers: value }))).toThrow('Hidden label layers');
        const options = { ...defaultPprofOptions, hiddenLabelLayers: [value as PprofLabelLayer] };
        expect(() => validatePprofOptions(options)).toThrow('Hidden label layers');
        expect(() => writePprofOptions(new URLSearchParams(), options)).toThrow('Hidden label layers');
    });
});
