import { Route, Routes, useLocation } from 'react-router-dom';

import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { LocalStorageKey } from 'src/const/localStorage';
import { routes } from 'src/const/routes';
import { uiFactory } from 'src/factory';
import type { TaskResult } from 'src/models/Task';
import { UserSettingsProvider } from 'src/providers/UserSettingsProvider';
import { renderWithRouter } from 'src/test/renderWithRouter';

import i18n from './i18n';
import { TaskHeader } from './TaskHeader';


jest.mock('./EditableTaskQuery/EditableTaskQuery', () => ({
    EditableTaskQuery: ({ additionalHeaderItems }: {additionalHeaderItems: React.ReactNode}) => <>{additionalHeaderItems}</>,
}));
jest.mock('./MetadataDialog', () => ({ MetadataDialog: () => null }));

function LocationOutput() {
    const location = useLocation();
    return <output aria-label="Current location">{location.pathname}{location.search}</output>;
}

describe('TaskHeader', () => {
    afterEach(() => { jest.restoreAllMocks(); });

    it.each([
        { wasm: true, optIn: true, inverse: false, local: true },
        { wasm: true, optIn: false, inverse: false, local: false },
        { wasm: false, optIn: true, inverse: false, local: false },
        { wasm: true, optIn: true, inverse: true, local: false },
    ])('should offer one pprof action with $wasm WASM, $optIn opt-in and $inverse inverse', async ({ wasm, optIn, inverse, local }) => {
        const user = userEvent.setup();
        jest.spyOn(uiFactory(), 'wasmEnabled').mockReturnValue(wasm);
        localStorage.setItem(LocalStorageKey.UserSettings, JSON.stringify({ mergeIntoPprofByDefault: optIn }));
        const task = {
            Spec: { MergeProfiles: {
                Query: { Selector: '{service="test"}', MaxSamples: 25 },
                MaxSamples: 100,
                Format: { JSONFlamegraph: { ShowLineNumbers: true, Inverse: inverse } },
            } },
        } as unknown as TaskResult;
        renderWithRouter(<UserSettingsProvider><Routes>
            <Route path="/" element={<TaskHeader task={task} header={<h1>Profile</h1>} />} />
            <Route path={routes.build} element={<LocationOutput />} />
        </Routes></UserSettingsProvider>, ['/']);

        await user.click(screen.getByRole('button', { name: i18n('taskActions') }));
        expect(screen.queryByText(i18n(local ? 'getPprof' : 'renderLocally'))).not.toBeInTheDocument();
        await user.click(screen.getByText(i18n(local ? 'renderLocally' : 'getPprof')));

        const url = new URL(screen.getByLabelText('Current location').textContent!, 'http://localhost');
        expect(url.pathname).toBe(routes.build);
        expect(url.searchParams.get('selector')).toBe('{service="test"}');
        expect(url.searchParams.get('maxProfiles')).toBe('25');
        expect(url.searchParams.get('rawProfile')).toBe('true');
        expect(url.searchParams.get('lineNumbers')).toBe(local ? 'true' : null);
    });
});
