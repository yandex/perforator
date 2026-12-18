import { dateTime, dateTimeParse, isLikeRelative } from '@gravity-ui/date-utils';

import { parseTimeInterval, type TimeInterval } from '../TimeInterval';


// Monitoring's ThinTimelineControls2 uses local wall time without a UTC offset.
const MONITORING_FORMAT = 'YYYY-MM-DD HH:mm:ss';

export function formatIntervalText(interval: TimeInterval): string {
    const { start, end } = parseTimeInterval(interval);
    return `${start.format(MONITORING_FORMAT)} — ${end.format(MONITORING_FORMAT)}`;
}

function parseBoundary(input: string) {
    const format = input.includes('.') ? 'DD.MM.YYYY HH:mm' : MONITORING_FORMAT;
    if (isLikeRelative(input)) {
        return dateTimeParse(input);
    }
    return dateTime({ input, format });
}

export function parseIntervalText(text: string): TimeInterval | undefined {
    const parts = text.trim().split(/\s+[—–-]\s+/);
    if (parts.length !== 2) {
        return undefined;
    }

    const [start, end] = parts.map(parseBoundary);
    if (!start?.isValid() || !end?.isValid() || start.valueOf() >= end.valueOf()) {
        return undefined;
    }
    return {
        start: isLikeRelative(parts[0]) ? parts[0] : start.toISOString(),
        end: isLikeRelative(parts[1]) ? parts[1] : end.toISOString(),
    };
}
