import React from 'react';

import { RelativeRangeDatePicker, type RelativeRangeDatePickerValue } from '@gravity-ui/date-components';
import { isLikeRelative } from '@gravity-ui/date-utils';
import { Calendar } from '@gravity-ui/icons';
import { Button, Icon, TextInput } from '@gravity-ui/uikit';

import { parseTime, type TimeInterval } from '../TimeInterval';

import { formatIntervalText, parseIntervalText } from './intervalText';

import './DateRangePicker.scss';


type DatePickerValue = RelativeRangeDatePickerValue['start'];

const makeDatePickerTime = (value: string): DatePickerValue => (
    isLikeRelative(value)
        ? {
            type: 'relative',
            value,
        } : {
            type: 'absolute',
            value: parseTime(value),
        }
);

const makeDatePickerInterval = (interval: TimeInterval) => ({
    start: makeDatePickerTime(interval.start),
    end: makeDatePickerTime(interval.end),
});

const datePickerValueToString = (time: DatePickerValue): string | null => {
    if (!time) {
        return null;
    }
    return (
        time.type === 'relative'
            ? time.value
            : time.value.toISOString()
    );
};

interface DateRangePickerProps {
    interval: TimeInterval;
    onUpdate?: (value: TimeInterval) => void;
}

export const DateRangePicker: React.FC<DateRangePickerProps> = ({ interval, onUpdate }: DateRangePickerProps) => (
    <div onPaste={event => {
        const pasted = parseIntervalText(event.clipboardData.getData('text/plain'));
        if (pasted && onUpdate) {
            event.preventDefault();
            event.stopPropagation();
            onUpdate(pasted);
        }
    }}>
        {/* Reset the open calendar's draft when the applied interval changes. */}
        <RelativeRangeDatePicker
            key={`${interval.start}/${interval.end}`}
            className="date-range-picker"
            value={makeDatePickerInterval(interval)}
            renderControl={({ title, open, triggerProps: { onClick, onKeyDown, ...inputProps } }) => (
                <TextInput
                    value={title}
                    onKeyDown={onKeyDown}
                    controlProps={{
                        ...inputProps,
                        'aria-label': 'Time interval',
                        onClick: event => event.currentTarget.select(),
                        onCopy: event => {
                            event.preventDefault();
                            event.clipboardData.setData('text/plain', formatIntervalText(interval));
                        },
                    }}
                    endContent={
                        <Button
                            view="flat-secondary"
                            size="s"
                            aria-label="Open calendar"
                            aria-haspopup="dialog"
                            aria-expanded={open}
                            onClick={onClick}
                        >
                            <Icon data={Calendar}/>
                        </Button>
                    }
                />
            )}
            onUpdate={range => {
                if (range) {
                    const start = datePickerValueToString(range.start);
                    const end = datePickerValueToString(range.end);
                    if (start && end) {
                        onUpdate?.({ start, end });
                    }
                }
            }}
            format="DD.MM.YYYY HH:mm"
            withApplyButton
            withPresets
        />
    </div>
);
