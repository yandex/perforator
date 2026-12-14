import type { ProgressColorStops } from '@gravity-ui/uikit';
import { Progress } from '@gravity-ui/uikit';


const selfTimeColorStops: ProgressColorStops[] = [
    { stop: 1, theme: 'success' },
    { stop: 2, theme: 'warning' },
    { stop: 5, theme: 'danger' },
];

const totalTimeColorStops: ProgressColorStops[] = [
    { stop: 10, theme: 'success' },
    { stop: 50, theme: 'warning' },
    { stop: 90, theme: 'danger' },
];

export function CoreProgress({ value, text, cumulative }: { value: number; text: string; cumulative?: boolean }) {
    if (value === 0) {
        return '—';
    }

    // everything < 0.5 is visually indistinguishable from 0
    const progressValue = value > 0 ? Math.max(value, 1) : 0;

    return <Progress
        text={<span className={'cluster-top-table__progress-text'}>{text}</span>}
        size="m"
        className={'cluster-top-table__progress'}
        value={progressValue}
        colorStops={cumulative ? totalTimeColorStops : selfTimeColorStops}
    />;
}
