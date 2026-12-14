import { useCallback, useEffect, useMemo } from 'react';

import { useSearchParams } from 'react-router-dom';

import { useQuery } from '@tanstack/react-query';

import { Alert, Loader } from '@gravity-ui/uikit';

import { Beta } from 'src/components/Beta/Beta';
import { ClusterTopFunctionDetails } from 'src/components/ClusterTopTable/ClusterTopFunctionDetails';
import { ClusterTopTable } from 'src/components/ClusterTopTable/ClusterTopTable';
import { clusterTopGenerationsQueryKeys, getGenerationCachePolicy } from 'src/components/ClusterTopTable/queries';
import { countHoursInterval } from 'src/components/ClusterTopTable/utils';
import { ErrorPanel } from 'src/components/ErrorPanel/ErrorPanel';
import { GenerationCalendarSelector } from 'src/components/GenerationCalendarSelector';
import { ClusterTopGenerationStatus } from 'src/generated/perforator/proto/perforator/perforator';
import { apiClient } from 'src/utils/api';

import i18n from './i18n';
import type { Page } from './Page';


export const ClusterTop: Page = ({ header }) => {
    const [searchParams, setSearchParams] = useSearchParams();
    const functionName = searchParams.get('function');
    const currentGeneration = searchParams.get('generation') ?? '';
    const setGeneration = useCallback((value: string) => {
        setSearchParams(previous => {
            const next = new URLSearchParams(previous);
            if (previous.get('generation') && previous.get('generation') !== value) {
                next.delete('open_binary');
                next.delete('open_build');
            }
            next.set('generation', value);
            return next;
        });
    }, [setSearchParams]);
    const {
        error,
        data: generations,
        isPending,
    } = useQuery({
        queryKey: clusterTopGenerationsQueryKeys(),
        queryFn: () => apiClient.getGenerations(null, {}).then(value => value.data),
        ...getGenerationCachePolicy(ClusterTopGenerationStatus.COMPLETED),
    });
    const currentGenerationObject = useMemo(
        () => generations?.Generations.find(({ ID }) => ID === Number(currentGeneration)),
        [currentGeneration, generations?.Generations],
    );

    useEffect(() => {
        if (currentGeneration === '' && !isPending && !error && (generations?.Generations?.length ?? 0) > 0) {
            setGeneration(String(generations?.Generations[0].ID));
        }
    }, [currentGeneration, error, generations?.Generations, isPending, setGeneration]);

    const timeInterval = currentGenerationObject ? countHoursInterval(currentGenerationObject) : 0;

    if (error) {
        return <ErrorPanel message={error?.message}/>;
    }

    if (isPending) {
        return <Loader/>;
    }

    return (<>
        {header}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>{i18n('clusterTop')} <Beta/></div>
            <GenerationCalendarSelector
                generations={generations?.Generations ?? []}
                value={currentGeneration}
                onUpdate={setGeneration}
            />
            {currentGenerationObject?.GenerationStatus === ClusterTopGenerationStatus.IN_PROGRESS && (
                <Alert
                    theme="warning"
                    message={i18n('generationInProgress')}
                />
            )}
            {currentGenerationObject && (functionName ? (
                <ClusterTopFunctionDetails
                    key={JSON.stringify([currentGenerationObject.ID, functionName])}
                    functionName={functionName}
                    generation={currentGenerationObject}
                />
            ) : timeInterval > 0 && (
                <ClusterTopTable
                    key={currentGenerationObject.ID}
                    generation={currentGenerationObject}
                />
            ))}
        </div>
    </>
    );
};
