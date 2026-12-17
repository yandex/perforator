/* eslint-disable @typescript-eslint/member-ordering */
/* eslint-disable @typescript-eslint/no-unused-vars */

import type React from 'react';

import type { SubheaderMenuItem } from '@gravity-ui/navigation';
import type { ThemeType } from '@gravity-ui/uikit';

import { CopyableId } from 'src/components/ClusterTopTable/CopyableId';
import type { ShareStringBuilder } from 'src/components/ShareButton/utils';
import { SHARE_FORMATS } from 'src/components/ShareButton/utils';
import type { ProfileData, StringifiedNode } from 'src/models/Profile';
import type { SendError } from 'src/utils/error';
import { fakeRum, type Rum } from 'src/utils/rum';

import i18n from './i18n';


export interface SourcePreview {
    renderLink: (label: string, line?: number) => React.ReactNode;
    source?: { lines: string[]; href: (line?: number) => string };
}

export class UIFactory {
    configureApp = (): void => {};

    gravityStyles = () => true;

    wasmEnabled = () => false;

    docsLink = (): Optional<string> => 'https://perforator.tech/docs/';
    supportChatLink = (): Optional<string> => undefined;
    bugReportLink = (): Optional<string> => undefined;
    ciLink = (): Optional<string> => undefined;

    clientSpeedDebugLink = (): Optional<string> => undefined;

    makeTraceUrl = (traceId: string): Optional<string> => undefined;

    authorizationSupported = () => false;
    loginCookie = (): Optional<string> => undefined;
    defaultUser = (): Optional<string> => undefined;
    renderUserLink = (user: Optional<string>): React.ReactNode => user;
    makeUserLink = (user: Optional<string>): Optional<string> => undefined;
    makeUserAvatarLink = (user: Optional<string>): Optional<string> => undefined;

    defaultCluster = () => 'unknown';

    clusterName = () => i18n('zone');
    serviceName = () => i18n('service');
    podName = () => i18n('pod');
    nodeName = () => i18n('node');

    makeServiceUrl = (cluster: string, service: Optional<string>): Optional<string> => undefined;
    makePodUrl = (cluster: string, pod: Optional<string>): Optional<string> => undefined;
    makeNodeUrl = (cluster: string, node: Optional<string>): Optional<string> => undefined;
    makeExecutorLink = (executorName: string): Optional<string> => undefined;

    shareFormats = (): [string, ShareStringBuilder][] => SHARE_FORMATS;

    subheaderItemsCount = () => 0;
    useSubheaderItems = (asideRef: React.RefObject<HTMLDivElement>): SubheaderMenuItem[] => [];

    initializeExternal = (_arg: { theme: ThemeType }) => null as React.ReactNode;

    rum = (): Rum => fakeRum;
    logError: SendError = (error, additional, level) => console.error(error, additional, level);

    parseLegacyFormat: ((data: string) => ProfileData) | undefined = undefined;

    queryLanguageDocsLink = (): string => 'https://perforator.tech/docs/en/reference/querylang';

    footerCopyright = (): string => '';

    sampleSizes = () => [1, 10, 50, 100, 500, 1000];
    defaultSampleSize = () => 100;
    renderBuildCommit = (commitId: string): React.ReactNode => <CopyableId value={commitId}/>;
    useSourcePreviews = (_files: Map<string, number>, _commitId: string) => new Map<string, SourcePreview>();
    goToDefinitionHref = (_: StringifiedNode): string => '';

    reachGoal = (_: string) => {};
}
