import React from 'react';

import { useNavigate } from 'react-router-dom';

import { dateTimeParse } from '@gravity-ui/date-utils';
import { Check, Xmark } from '@gravity-ui/icons';
import { Button, Icon } from '@gravity-ui/uikit';

import { SwitchableSelectorInput } from 'src/components/MergeProfilesForm/TokensInput/SwitchableSelectorInput';
import { uiFactory } from 'src/factory';
import type { TaskResult } from 'src/models/Task';
import { boolToString } from 'src/utils/bool';
import { redirectToTaskPage, taskFormatToQueryFormat } from 'src/utils/profileTask';
import { preserveWellKnownQueryParams } from 'src/utils/profileTask/preserveWellKnown';
import { cutIdFromSelector, cutSpaceFromSelector, cutTimeFromSelector, normalizeTaskSelector, parseTimestampFromSelector, removeOptionalTailingComma } from 'src/utils/selector';

import { areIntervalsEqual, type TimeInterval } from '../../TimeIntervalInput/TimeInterval';
import { TimeIntervalInput as TimeIntervalInputRaw } from '../../TimeIntervalInput/TimeIntervalInput';
import { MinimalHeader } from '../TaskHeader';

import i18n from './i18n';

import './EditableTaskQuery.scss';


interface EditableTaskQueryProps {
    task: TaskResult | null;
    additionalHeaderItems?: React.ReactElement;
    header: React.ReactElement;
    embed?: boolean;
}

const TimeIntervalInput = React.memo(TimeIntervalInputRaw);


export const EditableTaskQuery: React.FC<EditableTaskQueryProps> = ({ task, additionalHeaderItems, header, embed }) => {
    const spec = task?.Spec?.MergeProfiles;
    const query = spec?.Query;
    const selector = normalizeTaskSelector(query?.Selector);
    const maxSamples = query?.MaxSamples || spec?.MaxSamples as number;
    const format = spec?.Format?.JSONFlamegraph;
    const areLineNumbersEnabled = format?.ShowLineNumbers ?? new URLSearchParams(window.location.search).get('lineNumbers') === 'true';

    const navigate = useNavigate();
    const isSingleProfile = maxSamples === 1;

    const timestamps = React.useMemo(() => selector ? parseTimestampFromSelector(selector) : null, [selector]);
    const time = React.useMemo<TimeInterval | null>(() => {
        if (!timestamps) {
            return null;
        }
        const baseTime = {
            from: timestamps.from ?? query?.TimeInterval?.From,
            to: timestamps.to ?? query?.TimeInterval?.To,
        };

        if (!baseTime.from || !baseTime.to) {
            return null;
        }

        if (isSingleProfile) {
            return {
                start: dateTimeParse(baseTime?.from)?.subtract(5, 'm').toISOString(),
                end: dateTimeParse(baseTime?.to)?.add(5, 'm').toISOString(),
            } as TimeInterval;
        }
        else {
            return {
                start: baseTime.from,
                end: baseTime.to,
            } as TimeInterval;
        }
    }, [isSingleProfile, timestamps, query?.TimeInterval]);

    const initialSelector = selector ? cutSpaceFromSelector(cutTimeFromSelector(selector)) : undefined;
    const [currentSelector, setCurrentSelector] = React.useState<string | undefined>(initialSelector);
    const [timelineValue, setTimelineValue] = React.useState<TimeInterval | undefined>(undefined);

    React.useEffect(() => {
        if (initialSelector) {
            setCurrentSelector(initialSelector);
        }
    }, [initialSelector]);

    const hasSelectorChanged = currentSelector !== initialSelector;
    const hasSelectionChanged = timelineValue && time ? !areIntervalsEqual(timelineValue, time) : false;
    const hasChanges = hasSelectorChanged || hasSelectionChanged;

    const handleSave = React.useCallback(() => {
        if (!selector) {
            return;
        }

        const maxProfiles = maxSamples;
        const selectorToSave = currentSelector ? removeOptionalTailingComma(currentSelector) : cutTimeFromSelector(selector);

        let newSelector = selectorToSave;
        if (isSingleProfile && hasSelectionChanged) {
            newSelector = cutIdFromSelector(newSelector);
        }

        if (timelineValue || time) {
            const timeToSave = timelineValue || time;
            if (timeToSave) {

                uiFactory().reachGoal('EDIT_TASK_HEADER');

                redirectToTaskPage(navigate, {
                    ...Object.fromEntries(preserveWellKnownQueryParams(new URLSearchParams(window.location.search))),
                    selector: newSelector,
                    maxProfiles: maxProfiles,
                    from: timeToSave.start,
                    to: timeToSave.end,
                    fromExclusive: timestamps?.fromExclusive,
                    toExclusive: timestamps?.toExclusive,
                    lineNumbers: boolToString(areLineNumbersEnabled),
                    format: taskFormatToQueryFormat(task),
                });
            }
        }
    }, [areLineNumbersEnabled, timestamps, currentSelector, hasSelectionChanged, isSingleProfile, maxSamples, navigate, selector, task, time, timelineValue]);

    const handleCancel = React.useCallback(() => {
        setCurrentSelector(initialSelector);
        if (time) {
            setTimelineValue(time);
        }
    }, [initialSelector, time]);

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if ((event.ctrlKey || event.metaKey) && event.code === 'Enter') {
            handleSave();
        }
    };

    const controls = React.useMemo(() => (
        <div className="editable-task-query__controls">
            <Button
                aria-label={i18n('cancelChanges')}
                className="editable-task-query__button"
                onClick={handleCancel}
                view="flat"
                disabled={!hasChanges}
            >
                <Icon size={14} data={Xmark} />
            </Button>
            <Button
                aria-label={i18n('saveChanges')}
                className="editable-task-query__button"
                disabled={!hasChanges}
                onClick={handleSave}
                view="action"
            >
                <Icon size={14} data={Check} />
            </Button>
        </div>
    ), [handleCancel, handleSave, hasChanges]);

    if (!task || !time) {
        return <MinimalHeader header={header} additionalHeaderItems={additionalHeaderItems}/>;
    }

    return (
        <div className="editable-task-query" onKeyDown={handleKeyDown}>
            <div className="editable-task-query__header">
                <TimeIntervalInput
                    initInterval={time}
                    interval={timelineValue}
                    onUpdate={setTimelineValue}
                    header={header}
                    additionalHeaderItems={additionalHeaderItems}
                    numberOfIntervals={isSingleProfile ? 10 : undefined}
                    headerControls
                    additionalItems={embed ? controls : undefined}
                />
                {!embed && (
                    <div className="editable-task-query__input">
                        <SwitchableSelectorInput
                            className="editable-task-query__query-language-editor"
                            wrapperClassName="editable-task-query__editor-wrapper"
                            selector={currentSelector}
                            onUpdate={setCurrentSelector}
                            height="18px"
                        />
                        {controls}
                    </div>
                )}
            </div>
        </div>
    );
};
