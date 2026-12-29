import { afterEach, expect, it, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react';

import type { apiClient as ApiClient } from 'src/utils/api';

import type * as TaskModule from './Task';


jest.mock('src/utils/api', () => ({ apiClient: { getTask: jest.fn() } }));
jest.mock('src/components/TaskCard/TaskHeader', () => ({ TaskHeader: () => null }));
jest.mock('src/components/TaskReport/TaskReport', () => ({ TaskReport: () => null }));

const { Task } = jest.requireActual<typeof TaskModule>('./Task');
const { apiClient } = jest.requireMock<{ apiClient: typeof ApiClient }>('src/utils/api');

afterEach(() => {
    jest.restoreAllMocks();
});

it('replaces the loader with the server message and stops polling after a 401', async () => {
    const clear = jest.spyOn(window, 'clearInterval');
    jest.mocked(apiClient.getTask).mockRejectedValue({
        isAxiosError: true,
        message: 'Request failed with status code 401',
        response: {
            status: 401,
            data: 'Failed to authorize user\n',
            headers: { 'content-type': 'text/plain; charset=utf-8' },
        },
    });
    const { container } = render(<Task header={<div />} embed={false} />);
    expect(container.querySelector('.g-loader')).toBeInTheDocument();
    expect(await screen.findByText('HTTP 401: Failed to authorize user')).toBeInTheDocument();
    expect(container.querySelector('.g-loader')).toBeNull();
    expect(clear).toHaveBeenCalledWith(expect.any(Number));
});
