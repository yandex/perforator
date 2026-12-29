import { expect, it, jest } from '@jest/globals';
import { renderHook, waitFor } from '@testing-library/react';

import { useFetchResult } from './useFetchResult';


it('skips parsing HTTP errors and clears the error on a new URL', async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = jest.fn<typeof fetch>()
        .mockResolvedValueOnce({
            ok: false, status: 403, headers: new Headers({ 'content-type': 'application/json' }),
            json: async () => ({ message: 'Access denied' }),
        } as Response)
        .mockResolvedValueOnce({ ok: true } as Response);
    const extractData = jest.fn(async () => 'profile');
    try {
        const { result, rerender } = renderHook((url: string) => useFetchResult({ url, extractData }), {
            initialProps: '/first',
        });
        await waitFor(() => expect(result.current.error?.message).toBe('HTTP 403: Access denied'));
        expect(result.current.loading).toBe(false);
        expect(extractData).not.toHaveBeenCalled();

        rerender('/second');
        await waitFor(() => expect(result.current.data).toBe('profile'));
        expect(result.current.error).toBeUndefined();
    } finally {
        globalThis.fetch = originalFetch;
    }
});
