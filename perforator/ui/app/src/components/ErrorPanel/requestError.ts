import { isAxiosError } from 'axios';

import i18n from './i18n';


function httpError(status: number, data: unknown, contentType: string): Error {
    let detail = '';
    if (typeof data === 'object' && data && 'message' in data && typeof data.message === 'string') {
        detail = data.message.trim();
    } else if (typeof data === 'string' && contentType.startsWith('text/plain')) {
        detail = data.trim();
    }
    return new Error(detail ? `HTTP ${status}: ${detail}` : `HTTP ${status}`);
}

export function requestError(error: unknown): Error {
    if (isAxiosError(error) && error.response) {
        const { status, data, headers } = error.response;
        return httpError(status, data, String(headers?.['content-type'] ?? ''));
    }
    return error instanceof Error && error.message ? error : new Error(i18n('unknownError'));
}

export async function fetchError(response: Response): Promise<Error> {
    const contentType = response.headers.get('content-type') ?? '';
    let data: unknown;
    if (contentType.startsWith('application/json')) {
        data = await response.json().catch(() => undefined);
    } else if (contentType.startsWith('text/plain')) {
        data = await response.text().catch(() => undefined);
    }
    return httpError(response.status, data, contentType);
}
