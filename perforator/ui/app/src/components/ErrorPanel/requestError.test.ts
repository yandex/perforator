import { expect, it } from '@jest/globals';

import { requestError } from './requestError';


it('keeps the gateway message', () => {
    const error = requestError({
        isAxiosError: true,
        response: { status: 429, data: { code: 8, message: 'Too many unfinished tasks' }, headers: {} },
    });
    expect(error.message).toBe('HTTP 429: Too many unfinished tasks');
});

it('ignores HTML', () => {
    const error = requestError({
        isAxiosError: true,
        response: {
            status: 502,
            data: '<html>Bad Gateway</html>',
            headers: { 'content-type': 'text/html' },
        },
    });
    expect(error.message).toBe('HTTP 502');
});
