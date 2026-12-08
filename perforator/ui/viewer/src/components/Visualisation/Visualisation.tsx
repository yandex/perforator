import React, { useMemo, useState } from 'react';

import { useNavigate } from 'react-router-dom';

import type {  FlamegraphProps, QueryKeys, UserSettings } from '#flamegraph';
import { calculateTopForTable, Flamegraph, prerenderColors, SideBySide, TopTable, useLeftHeavyProfile } from '#flamegraph';

import { Loader, useThemeType } from '@gravity-ui/uikit';
import { Tabs } from '@gravity-ui/uikit/legacy';
import { createSuccessToast } from '../../utils/toaster';

import {  useTypedQuery } from '../../query-utils';
import { SettingsPopup } from '../SettingsPopup/SettingsPopup';

import i18n from './i18n';
import './Visualisation.css';
import { cn } from '../../utils/cn';

export type Tab = 'flame' | 'top' | 'sbs';
export interface VisualisationProps
    extends Pick<FlamegraphProps, 'profileData' | 'theme'> {
    loading: boolean;
}

const b = cn('vis')

export const Visualisation: React.FC<VisualisationProps> = ({ profileData, ...props }) => {
    const navigate = useNavigate();
    const [getQuery, setQuery] = useTypedQuery<'tab' | QueryKeys>();
    const requestedTab = getQuery('tab', 'flame');
    const tab: Tab = requestedTab === 'top' || requestedTab === 'sbs' ? requestedTab : 'flame';
    const isLeftHeavy = getQuery('leftHeavy', 'false') === 'true';
    const setIsLeftHeavy = React.useCallback((value: boolean) => {
        setQuery({ 'leftHeavy': value ? 'true' : 'false' });
    }, [setQuery]);
    const isTopTab = tab === 'top';
    const [isFirstTopRender, setIsFirstTopRender] = React.useState(isTopTab);
    React.useEffect(() => {
        setIsFirstTopRender(isFirstTopRender || isTopTab);
    }, [isFirstTopRender, isTopTab]);
    const theme = useThemeType()

    const prerenderedNewData = React.useMemo(() => {
        if (profileData) {
            return prerenderColors(profileData, { theme });
        }
        return null;
    }, [profileData, theme]);

     const isDiff = useMemo(() => Boolean(profileData?.rows?.[0][0].baseEventCount), [profileData])
    const newProfileData = useLeftHeavyProfile(prerenderedNewData, isLeftHeavy, getQuery, setQuery);


    const topData = React.useMemo(() => {
        return profileData && isFirstTopRender && newProfileData
            ? calculateTopForTable(
                  newProfileData.rows,
                  profileData.stringTable.length,
                  { rootCoords: [0, 0], omitted: [], keepCoords: null }
              )
            : null;
    }, [profileData, isFirstTopRender, newProfileData]);

    const [userSettings, setUserSettings] = useState<UserSettings>(() => {
        const defaults: UserSettings = {
            monospace: 'default',
            numTemplating: 'exponent',
            reverseFlameByDefault: true,
            shortenFrameTexts: 'false',
            theme: 'system'
        };
        try {
            const stored = localStorage.getItem('userSettings');
            return stored ? { ...defaults, ...JSON.parse(stored) } : defaults;
        } catch (e) {
            console.error(e);
            return defaults;
        }
    });

    const handleUserSettings = React.useCallback((settings: UserSettings) => {
        setUserSettings(settings);
        try {
            localStorage.setItem('userSettings', JSON.stringify(settings));
        } catch (e) {
            console.error(e);
        }
    }, []);

    const flamegraphProps: FlamegraphProps = {
        goToDefinitionHref: () => '',
        profileData: newProfileData,
        getState: getQuery,
        isDiff,
        setState: setQuery,
        onSuccess: createSuccessToast,
        userSettings,
        isLeftHeavy,
        onChangeLeftHeavy: setIsLeftHeavy,
        ...props
    };

    let content: React.JSX.Element | undefined;

    if (props.loading) {
        content = <Loader />;
    } else {
        if (tab === 'flame') {
            content = <Flamegraph {...flamegraphProps} />;
        }
        if (tab === 'top' && topData && profileData) {
            const topTableProps = {
                goToDefinitionHref: () => '',
                topData,
                profileData,
                userSettings,
                navigate,
                getState: getQuery,
                setState: setQuery,
                ...props
            };
            content = <TopTable {...topTableProps} />;
        }

        if(tab === 'sbs') {
            content = <SideBySide navigate={navigate} {...flamegraphProps} />;
        }
    }

    return (
        <div className={b({sbs: tab === 'sbs'})}>
            <div className={b('header')}>
                <Tabs
                    className={'vis_tabs'}
                    activeTab={tab}
                    items={[
                        { id: 'flame', title: i18n('flamegraph') },
                        { id: 'top', title: i18n('top') },
                        { id: 'sbs', title: i18n('sideBySide') }
                    ]}
                    onSelectTab={(newTab) => {
                        setQuery({ tab: newTab });
                    }}
                />
                <SettingsPopup settings={userSettings} onSettingsChange={handleUserSettings} />
            </div>
            {content}
        </div>
    );
};
