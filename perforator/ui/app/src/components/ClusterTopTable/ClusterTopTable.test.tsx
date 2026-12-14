import { expect, it } from '@jest/globals';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { screen } from '@testing-library/react';

import { ClusterTopGenerationStatus } from 'src/generated/perforator/proto/perforator/perforator';
import { renderWithRouter } from 'src/test/renderWithRouter';

import { ClusterTopTable } from './ClusterTopTable';
import { clusterTopFunctionsQueryKeys } from './queries';


it('exposes a direct link to the function while its row is collapsed', () => {
    const client = new QueryClient();
    const name = 'codec::operator%';
    const generation = { ID: 212, From: '', To: '', GenerationStatus: ClusterTopGenerationStatus.COMPLETED };
    client.setQueryData(clusterTopFunctionsQueryKeys(212, 'self_time', ''), {
        pages: [{ Instances: [{ Name: name }], HasMore: false }], pageParams: [0],
    });
    renderWithRouter(<QueryClientProvider client={client}><ClusterTopTable generation={generation}/></QueryClientProvider>,
        ['/cluster-top?generation=212']);

    expect(screen.getByRole('button', { name }).getAttribute('aria-expanded')).toBe('false');
    const link = screen.getByRole<HTMLAnchorElement>('link', { name: `Open function page · ${name}` });
    expect(link.tagName).toBe('A');
    const url = new URL(link.href);
    expect(url.pathname).toBe('/cluster-top');
    expect(Object.fromEntries(url.searchParams)).toEqual({ generation: '212', function: name, view: 'services' });
});
