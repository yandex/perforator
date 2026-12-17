import { type CSSProperties, Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';

import { ArrowUpRight, ChevronDown, ChevronUp, Flame } from '@gravity-ui/icons';
import { Button, HelpMark, Icon, Link, SegmentedRadioGroup } from '@gravity-ui/uikit';

import type { SourcePreview } from 'src/factory/UIFactory';
import type { ClusterTopQueryMetrics, ClusterTopQueryRow } from 'src/generated/perforator/proto/perforator/perforator';
import { cn } from 'src/utils/cn';

import i18n from './i18n';
import { type SourceRange, sourceRanges } from './sourceRanges';

import './SourceHeatmap.css';


const b = cn('source-heatmap');
const contextStep = 20;
type Metric = 'SelfCPU' | 'CumulativeCPU';
const cores = new Intl.NumberFormat(undefined, { maximumSignificantDigits: 4 });

interface SourceProps {
    filename: string;
    functionName: string;
    samples: Map<number, ClusterTopQueryRow['Metrics']>;
    peaks: ClusterTopQueryMetrics;
    totals?: ClusterTopQueryMetrics;
}

function share(value: number, base?: number) {
    if (!base || value > base) {
        return '—';
    }
    const percent = 100 * value / base;
    return percent > 0 && percent < 0.01 ? '<0.01%' : percent.toFixed(2) + '%';
}

export function SourceHeatmap({ filename, functionName, samples, lines, href, peaks, totals }: SourceProps & NonNullable<SourcePreview['source']>) {
    const numbers = [...samples.keys()].filter(n => n > 0);
    const [metric, setMetric] = useState<Metric>('SelfCPU');
    const value = (n: number) => samples.get(n)?.[metric] ?? 0;
    const hottest = numbers.reduce((best, line) => value(best) >= value(line) ? best : line);
    const maximum = peaks[metric];
    const [context, setContext] = useState<SourceRange[]>([]);
    const { ranges, functionStart } = sourceRanges(lines, functionName, numbers, context);
    const viewport = useRef<HTMLDivElement>(null);
    const [target, setTarget] = useState<HTMLDivElement | null>(null);
    const [showJump, setShowJump] = useState(false);
    useEffect(() => {
        if (!target) {
            return undefined;
        }
        const observer = new IntersectionObserver(([entry]) => setShowJump(!entry.isIntersecting), { root: viewport.current });
        observer.observe(target);
        return () => observer.disconnect();
    }, [target]);

    // Anchor the first existing row after an upward expansion, including wrapped lines.
    const anchor = useRef<{ line: number; top: number } | null>(null);
    const rowAt = (line: number) => viewport.current?.querySelector<HTMLElement>('[data-line="' + line + '"]');
    useLayoutEffect(() => {
        if (anchor.current && viewport.current) {
            const { line, top } = anchor.current;
            const row = rowAt(line);
            if (row) {
                viewport.current.scrollTop += row.getBoundingClientRect().top - top;
            }
            anchor.current = null;
        }
    }, [context]);

    function expand(start: number, end: number, above = false) {
        const row = above && rowAt(end + 1);
        if (row) {
            anchor.current = { line: end + 1, top: row.getBoundingClientRect().top };
        }
        setContext([...context, { start, end }]);
    }

    function gap(start: number, end: number) {
        if (end < start) {
            return null;
        }
        const count = end - start + 1;
        const step = Math.min(count, contextStep);
        const middle = start > 1 && end < lines.length;
        return <div className={b('gap')}>
            {middle && count <= contextStep ?
                <Button size="s" view="flat" onClick={() => expand(start, end)}>
                    {count === 1 ? i18n('showLine', { line: start }) : i18n('showLines', { start, end })}
                </Button> : <>
                    {start > 1 && <Button size="s" view="flat" onClick={() => expand(start, start + step - 1)}>
                        <Icon data={ChevronDown}/>{step === 1 ? i18n('showLine', { line: start }) : i18n('showBelow', { count: step })}
                    </Button>}
                    {middle && <span>{i18n('hiddenLines', { count })}</span>}
                    {end < lines.length && <Button size="s" view="flat" onClick={() => expand(end - step + 1, end, true)}>
                        <Icon data={ChevronUp}/>{step === 1 ? i18n('showLine', { line: end }) : i18n('showAbove', { count: step })}
                    </Button>}
                </>}
        </div>;
    }

    function figures(n: number) {
        return <>
            <span className={b('cores')}>{cores.format(value(n))}</span>
            <strong>{share(value(n), totals?.[metric])}</strong>
        </>;
    }

    function renderLine(code: string, n: number) {
        const ratio = maximum ? value(n) / maximum : 0;
        // Lift small samples above the background while keeping zero unshaded.
        const heat = ratio > 0 ? 7 + (50 - 7) * ratio ** 0.36 : 0;
        return <div key={n} data-line={n} className={b('row')} ref={n === hottest ? setTarget : undefined}
            style={{ '--heat': heat + '%' } as CSSProperties}>
            <a className={b('number')} href={href(n)} target="_blank" rel="noopener noreferrer"
                draggable={false} title={i18n('openSourceLine')}
                onClick={event => {
                    if (event.detail && !event.metaKey && !event.ctrlKey) {
                        event.preventDefault();
                    }
                }}>{n}</a>
            <code className={b('code')}>{code.split(/\b(void|int|for|if|else|return|func|var|const|auto|while|break|continue|case|switch|struct|class|static|bool|let|fn)\b/g)
                .map((part, i) => i % 2 ? <span key={i} className={b('keyword')}>{part}</span> : part)}</code>
            {samples.has(n) && figures(n)}
        </div>;
    }

    const self = metric === 'SelfCPU';
    return <div className={b({ metric: self ? 'self' : 'total' })}>
        <div className={b('toolbar')}>
            <Link href={href(functionStart)} target="_blank" rel="noopener noreferrer">
                {filename} <Icon data={ArrowUpRight} size={14}/>
            </Link>
            {context.length > 0 && <Button size="s" view="outlined" onClick={() => setContext([])}>{i18n('collapseContext')}</Button>}
            {showJump && value(hottest) > 0 && <Button size="s" view="outlined" onClick={() => target?.scrollIntoView({ block: 'center' })}>
                <Icon data={Flame}/>{i18n('hottestLine')}
            </Button>}
            <SegmentedRadioGroup size="s" value={metric} onUpdate={next => setMetric(next === 'SelfCPU' ? 'SelfCPU' : 'CumulativeCPU')}>
                <SegmentedRadioGroup.Option value="SelfCPU">{i18n('self')}</SegmentedRadioGroup.Option>
                <SegmentedRadioGroup.Option value="CumulativeCPU">{i18n('total')}</SegmentedRadioGroup.Option>
            </SegmentedRadioGroup>
        </div>
        <div className={b('row', { head: true })}>
            <span className={b('label')}>{i18n('source')} <HelpMark>{i18n('heatScale')}</HelpMark></span>
            <span className={b('cores')}>{i18n('cores')}</span>
            <span>{i18n(self ? 'self' : 'total')} % <HelpMark>
                {totals ? i18n(self ? 'buildSelfBase' : 'buildTotalBase') : i18n('sourceSharesUnavailable')}
            </HelpMark></span>
        </div>
        <div ref={viewport} className={b('viewport')}>
            {ranges.map(({ start, end }, i) => <Fragment key={start}>
                {gap(i ? ranges[i - 1].end + 1 : 1, start - 1)}
                {lines.slice(start - 1, end).map((text, index) => renderLine(text, start + index))}
            </Fragment>)}
            {gap(ranges[ranges.length - 1].end + 1, lines.length)}
        </div>
        {samples.has(0) && <div className={b('row', { unknown: true })}>
            <span className={b('label')}>{i18n('unresolvedLine')} <HelpMark>{i18n('unresolvedLineHelp')}</HelpMark></span>{figures(0)}
        </div>}
    </div>;
}
