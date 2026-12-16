import { labelLayers, type PprofLabelLayer } from '#flamegraph/pprof/options';

import type { Theme } from '@gravity-ui/uikit';

import { LocalStorageKey } from 'src/const/localStorage';
import { THEME_PARAM } from 'src/const/query';


export type ShortenMode = 'true' | 'false' | 'hover';

export type NumTemplatingFormat = 'exponent' | 'hugenum';

export type PythonPrettifyLevel = 'off' | 'mixed' | 'python-only';

export interface UserSettings {
    monospace: 'default' | 'system';
    numTemplating: NumTemplatingFormat;
    theme: Theme;
    shortenFrameTexts: ShortenMode;
    reverseFlameByDefault: boolean;
    mergeIntoPprofByDefault: boolean;
    pythonPrettifyLevel: PythonPrettifyLevel;
    facetFilterCollapsed: boolean;
    pruneByDefault: readonly PprofLabelLayer[];
}

const getUserSettingsFromLocalStorage = (): any => {
    try {
        return JSON.parse(localStorage.getItem(LocalStorageKey.UserSettings) || '{}');
    } catch (err: any) {
        console.error('Failed to get user settings from local storage:', err);
        return {};
    }
};

export const initialUserSettings = (): UserSettings => {
    const searchParams = new URLSearchParams(window.location.search);
    const userSettings = getUserSettingsFromLocalStorage();
    const theme = (
        searchParams.get(THEME_PARAM)
        || userSettings['theme']
        || 'system'
    );
    return {
        shortenFrameTexts: 'false',
        monospace: 'default',
        reverseFlameByDefault: true,
        mergeIntoPprofByDefault: false,
        numTemplating: 'hugenum',
        pythonPrettifyLevel: 'off',
        ...userSettings,
        pruneByDefault: labelLayers.filter(layer => Array.isArray(userSettings.pruneByDefault)
            && userSettings.pruneByDefault.includes(layer)),
        facetFilterCollapsed: userSettings['facetFilterCollapsed'] ?? false,
        theme,
    };
};
