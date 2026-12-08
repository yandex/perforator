import React from 'react';

import { BrowserRouter } from 'react-router-dom';

import { parseFromWebStream } from '@discoveryjs/json-ext';

import { Alert, Loader, ThemeProvider, useThemeType } from '@gravity-ui/uikit';
import type { ProfileData } from '#flamegraph';

import { base64toUint8Array } from '../../utils/base64';
import { Visualisation } from '../Visualisation/Visualisation';

import i18n from './i18n';

import './Viewer.css';

const JsonVisualisation = ({ data }: { data: string }) => {
    const theme = useThemeType();
    const [profile, setProfile] = React.useState<ProfileData>();
    const [error, setError] = React.useState<Error>();
    React.useEffect(() => {
        const stream = new Blob([base64toUint8Array(data)]).stream().pipeThrough(new DecompressionStream('gzip'));
        parseFromWebStream(stream).then(setProfile).catch(cause => {
            setError(cause instanceof Error ? cause : new Error(String(cause)));
        });
    }, [data]);
    if (error) { return <Alert theme="danger" title={i18n('loadError')} message={error.message} />; }
    return profile ? <Visualisation profileData={profile} theme={theme} loading={false} /> : <Loader />;
};

export const ViewerApp = () => <ThemeProvider theme="system">
    <BrowserRouter>
        {window.__data__ ? <JsonVisualisation data={window.__data__} /> :
            <Alert theme="danger" title={i18n('noProfile')} message={i18n('generateProfile')} />}
    </BrowserRouter>
</ThemeProvider>;
