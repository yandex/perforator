import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { LocalStorageKey } from 'src/const/localStorage';
import { uiFactory } from 'src/factory';
import { UserSettingsProvider } from 'src/providers/UserSettingsProvider';

import i18n from './i18n';
import { SettingsPanel } from './SettingsPanel';


describe('SettingsPanel', () => {
    afterEach(() => { jest.restoreAllMocks(); });

    it('should hide local rendering when the factory disables WASM, even with a saved opt-in', () => {
        jest.spyOn(uiFactory(), 'wasmEnabled').mockReturnValue(false);
        localStorage.setItem(LocalStorageKey.UserSettings, JSON.stringify({ mergeIntoPprofByDefault: true }));

        render(<UserSettingsProvider><SettingsPanel /></UserSettingsProvider>);

        expect(screen.queryByText(i18n('pruneByDefault'))).not.toBeInTheDocument();
        expect(screen.queryByRole('switch', { name: i18n('localRendering') })).not.toBeInTheDocument();
    });

    it.each([false, true])('should persist changes to local rendering from saved value %s', async saved => {
        const user = userEvent.setup();
        jest.spyOn(uiFactory(), 'wasmEnabled').mockReturnValue(true);
        localStorage.setItem(LocalStorageKey.UserSettings, JSON.stringify({ mergeIntoPprofByDefault: saved, theme: 'dark' }));
        const panel = render(<UserSettingsProvider><SettingsPanel /></UserSettingsProvider>);
        const toggle = screen.getByRole('switch', { name: i18n('localRendering') });
        expect(toggle).toHaveProperty('checked', saved);

        await user.click(toggle);

        expect(toggle).toHaveProperty('checked', !saved);
        expect(JSON.parse(localStorage.getItem(LocalStorageKey.UserSettings)!)).toMatchObject({
            mergeIntoPprofByDefault: !saved, theme: 'dark',
        });
        panel.unmount();
        render(<UserSettingsProvider><SettingsPanel /></UserSettingsProvider>);
        expect(screen.getByRole('switch', { name: i18n('localRendering') })).toHaveProperty('checked', !saved);
    });
});
