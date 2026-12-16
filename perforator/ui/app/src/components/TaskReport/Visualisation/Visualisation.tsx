import React from 'react';

import { useNavigate } from 'react-router-dom';

import type { FlamegraphProps, QueryKeys, TopTableProps } from '#flamegraph';
import {
    buildFacetIndex,
    calculateTopForTable as calculateTopForTableOriginal,
    Flamegraph,
    getAvailableFacetGroups,
    getFacetKeepCoordinates,
    SideBySide,
    TopTable,
    useLeftHeavyProfile,
} from '#flamegraph';

import { Funnel } from '@gravity-ui/icons';
import { Button, Icon, Loader } from '@gravity-ui/uikit';
import { Tabs } from '@gravity-ui/uikit/legacy';

import { Beta } from 'src/components/Beta/Beta';
import { ErrorBoundary } from 'src/components/ErrorBoundary/ErrorBoundary';
import { useFullscreen } from 'src/components/Fullscreen/FullscreenContext';
import { uiFactory } from 'src/factory';
import { useUserSettings } from 'src/providers/UserSettingsProvider';
import { boolToString } from 'src/utils/bool';
import { cn } from 'src/utils/cn';
import { withMeasureTime } from 'src/utils/logging';
import { measureBrowserMemory } from 'src/utils/performance';
import { useTypedQuery } from 'src/utils/query';
import { createSuccessToast } from 'src/utils/toaster';

import type { Tab } from '../TaskFlamegraph/TaskFlamegraph';

import { FacetFilter, type LayerControls } from './FacetFilter/FacetFilter';
import { useFacetSelection } from './FacetFilter/useFacetSelection';
import i18n from './i18n';

import './Visualisation.css';


const b = cn('visualisation');

const calculateTopForTable = withMeasureTime(calculateTopForTableOriginal, 'calculateTopForTable', (ms) => uiFactory().rum()?.sendDelta?.('calculateTopForTable', ms));

const leftHeavyProfileOptions = {
    onCreateLeftHeavyMeasure: (ms: number) => uiFactory().rum()?.sendDelta?.('createLeftHeavy', ms),
    onInverseLeftHeavyMeasure: (ms: number) => uiFactory().rum()?.sendDelta?.('inverseLeftHeavy', ms),
};


type FlamegraphSizes = 'xs' | 's' | 'm' | 'l' | 'xl' | 'xxl';

const enum SizeThresholds {
    XS = 10_000,
    S = 50_000,
    M = 100_000,
    L = 500_000,
    XL = 1_000_000,
}

function getFlamegraphSize(n: number): FlamegraphSizes {
    if (n < SizeThresholds.XS) {
        return 'xs';
    }
    else if (n < SizeThresholds.S) {
        return 's';
    }
    else if (n < SizeThresholds.M) {
        return 'm';
    }
    else if (n < SizeThresholds.L) {
        return 'l';
    }
    else if (n < SizeThresholds.XL) {
        return 'xl';
    }

    return 'xxl';
}

export interface VisualisationProps extends Pick<FlamegraphProps,
'profileData'
 | 'isDiff'
 | 'theme'
 | 'userSettings'
 | 'disableHoverPopup'
 | 'onFrameClick'
 | 'onFrameAltClick'
 | 'onContextClick'
 | 'onContextItemClick'
 | 'onResetOmitted'
 | 'onSearch'
 | 'onKeepOnlyFound'
 | 'onSearchReset'
 | 'setOffsetterRef'
 | 'onChangeLeftHeavy'
 | 'showLineNumbers'
 | 'setShowLineNumbers'
 | 'disableLineNumbers'
 > {
    layers?: LayerControls;
    loading: boolean;
    onFinishRendering?: () => void;
}

const RUM_BASE_NAME = 'flamegraph-render';

export const Visualisation: React.FC<VisualisationProps> = ({ profileData, onFinishRendering, layers, ...props }) => {
    const navigate = useNavigate();
    const [getQuery, setQuery] = useTypedQuery<'tab' | QueryKeys>();
    const tab: Tab = getQuery('tab', 'flame') as Tab;
    const isTopTab = tab === 'top' || tab === 'sbs';
    const [isFirstTopRender, setIsFirstTopRender] = React.useState(isTopTab);
    const { userSettings, setUserSettings } = useUserSettings();
    const isFacetFilterCollapsed = userSettings.facetFilterCollapsed;
    const setIsFacetFilterCollapsed = React.useCallback((collapsed: boolean) => {
        setUserSettings({ ...userSettings, facetFilterCollapsed: collapsed });
    }, [setUserSettings, userSettings]);
    const facetFilterId = React.useId();
    React.useEffect(() => {
        setIsFirstTopRender(isFirstTopRender || isTopTab);
    }, [isFirstTopRender, isTopTab]);
    const { setEnabled } = useFullscreen();
    const isLeftHeavy = getQuery('leftHeavy', 'false') === 'true';
    const setIsLeftHeavy = React.useCallback((value: boolean) => {
        props.onChangeLeftHeavy?.(value);
        setQuery({ 'leftHeavy':  boolToString(value) });
    }, [setQuery, props.onChangeLeftHeavy]);

    React.useEffect(() => {
        if (!PerformanceObserver.supportedEntryTypes.includes('event')) {
            return () => {};
        }
        const observer = new PerformanceObserver((entries) => {
            const entry = entries.getEntriesByName('click')?.[0];
            if (!entry) {return;}
            // @ts-ignore
            if (entry?.target?.nodeName === 'CANVAS') {
                uiFactory?.().rum?.()?.sendDelta?.('flamegraph-rerender-full', entry.duration);
                uiFactory?.().rum?.()?.logInt?.('flamegraph-rerender-full-ev', entry.duration);
            }
        });
        // no durationThreshold in types yet
        //@ts-expect-error
        observer.observe({ type: 'event', durationThreshold: 16 });
        return () => {observer?.disconnect?.();};
    }, []);

    const newProfileData = useLeftHeavyProfile(profileData, isLeftHeavy, getQuery, setQuery, leftHeavyProfileOptions);
    const facetProfileData = props.isDiff ? null : newProfileData;
    const facetIndex = React.useMemo(() => buildFacetIndex(facetProfileData), [facetProfileData]);
    const [facetSelection, handleFacetToggle, clearFacetSelection] = useFacetSelection(layers?.hidden);
    const facetKeepCoordinates = React.useMemo(
        () => getFacetKeepCoordinates(facetProfileData, facetIndex, facetSelection),
        [facetIndex, facetSelection, facetProfileData],
    );
    const availableFacetGroups = React.useMemo(
        () => getAvailableFacetGroups(facetProfileData, facetIndex, facetSelection, facetKeepCoordinates),
        [facetIndex, facetKeepCoordinates, facetSelection, facetProfileData],
    );
    React.useEffect(() => {
        if (tab === 'sbs') {
            setEnabled(true);
        }
    }, []);

    const topData = React.useMemo(() => {
        return newProfileData && isFirstTopRender && newProfileData.rows
            ? calculateTopForTable(
                newProfileData.rows,
                newProfileData.stringTable.length,
                { rootCoords: [0, 0], omitted: [], keepCoords: null },
            )
            : null;
    }, [profileData, isFirstTopRender]);

    const totalFrames = profileData?.rows.reduce((a, row) => a + row.length, 0);

    React.useEffect(() => {
        if (totalFrames !== undefined) {
            uiFactory().rum()?.logInt?.(`${RUM_BASE_NAME}-total-frames`, totalFrames);
        }
    }, [totalFrames]);

    const handleFlamegraphFinish = React.useCallback<NonNullable<FlamegraphProps['onFinishRendering']>>((opts) => {
        const size = getFlamegraphSize(totalFrames ?? 0);
        onFinishRendering?.();
        const memory = measureBrowserMemory();
        function sendWithMetric(metricId: string) {
            if (opts?.delta && opts?.textNodesCount) {
                const additional = { textNodesCount: opts.textNodesCount, exceededLimit: opts.exceededLimit,
                    ...(memory ? memory : {}),
                };
                uiFactory().rum()?.sendDelta?.(metricId, opts.delta, { additional });
                uiFactory().rum()?.logInt?.(`${metricId}-nodes`, opts.textNodesCount);
                if (memory) {
                    uiFactory().rum()?.logMemory?.(metricId, memory);
                }
            }
        }
        sendWithMetric(RUM_BASE_NAME);
        sendWithMetric(RUM_BASE_NAME + '-' + size);
    }, [onFinishRendering, totalFrames]);

    let content: React.JSX.Element | undefined;

    if (props.loading) {
        content = <Loader />;
    } else {
        const flamegraphProps: FlamegraphProps = {
            profileData: newProfileData,
            getState: getQuery,
            setState: setQuery,
            useSelfAsScrollParent: true,
            onFinishRendering: handleFlamegraphFinish,
            onSuccess: createSuccessToast,
            goToDefinitionHref: uiFactory().goToDefinitionHref,
            isLeftHeavy,
            ...props,
            onChangeLeftHeavy: setIsLeftHeavy,
        };
        const topTableProps: TopTableProps | null = topData && profileData ? {
            topData,
            profileData,
            navigate,
            getState: getQuery,
            setState: setQuery,
            onFinishRendering: () => {
                onFinishRendering?.();
                const memory = measureBrowserMemory();
                if (memory) {
                    uiFactory().rum()?.logMemory?.('top-table', memory);
                }
            },
            goToDefinitionHref: uiFactory().goToDefinitionHref,
            ...props,
        } : null;

        if (tab === 'flame' ) {
            const activeFacetCount = Object.values(facetSelection).reduce((count, values) => count + values.size, 0);
            const showFacetPanel = !props.isDiff && (facetIndex.groups.length > 0 || activeFacetCount > 0 || Boolean(layers?.hidden.length));
            const filtersButton = showFacetPanel && (
                <Button
                    className={b('filters-toggle', { active: activeFacetCount > 0 }, 'flamegraph__button')}
                    view={activeFacetCount > 0 ? 'outlined-info' : 'normal'}
                    title={isFacetFilterCollapsed ? 'Expand filters' : 'Collapse filters'}
                    aria-controls={facetFilterId}
                    aria-expanded={!isFacetFilterCollapsed}
                    onClick={() => setIsFacetFilterCollapsed(!isFacetFilterCollapsed)}
                >
                    <Icon data={Funnel} size={16} />
                    Filters{activeFacetCount > 0 && ` · ${activeFacetCount} active`}
                </Button>
            );
            const flamegraph = (
                <ErrorBoundary>
                    <Flamegraph
                        {...flamegraphProps}
                        keepCoordinates={facetKeepCoordinates}
                        toolbarStart={filtersButton}
                    />
                </ErrorBoundary>
            );

            content = showFacetPanel ? (
                <div className={b('flamegraph-view')}>
                    <div className={b('flamegraph-layout', { collapsed: isFacetFilterCollapsed })}>
                        <FacetFilter
                            id={facetFilterId}
                            layers={layers}
                            groups={availableFacetGroups}
                            selection={facetSelection}
                            activeCount={activeFacetCount}
                            collapsed={isFacetFilterCollapsed}
                            onToggle={handleFacetToggle}
                            onClear={clearFacetSelection}
                        />
                        <div className={b('flamegraph-main')}>
                            {flamegraph}
                        </div>
                    </div>
                </div>
            ) : flamegraph;
        }
        if (tab === 'top' && topTableProps) {
            content = <TopTable
                {...topTableProps}
            />;
        }
        if ( tab === 'sbs' && topTableProps) {
            content = <ErrorBoundary>
                <SideBySide
                    {...flamegraphProps}
                    navigate={navigate}
                />
            </ErrorBoundary>;
        }
    }

    return <React.Fragment>
        <Tabs
            className={b('tabs')}
            activeTab={tab}
            items={[
                { id: 'flame', title: i18n('flamegraph') },
                { id: 'top', title: i18n('top') },
                { id: 'sbs', title: <>{i18n('sideBySide')} <Beta/></> },
            ]}
            onSelectTab={(newTab: Tab) => {
                setQuery({ tab: newTab });
            }}
        />
        {content}
    </React.Fragment>;
};
