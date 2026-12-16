import React from 'react';


let textContext: CanvasRenderingContext2D | null | undefined;

function fitLabel(label: string, width: number, context: CanvasRenderingContext2D): string {
    if (context.measureText(label).width <= width) {
        return label;
    }

    const characters = Array.from(label);
    let best = '…';
    let min = 2;
    let max = characters.length - 1;
    while (min <= max) {
        const keep = Math.floor((min + max) / 2);
        const start = characters.slice(0, Math.ceil(keep / 2)).join('');
        const end = characters.slice(-Math.floor(keep / 2)).join('');
        const shortened = `${start}…${end}`;
        if (context.measureText(shortened).width <= width) {
            best = shortened;
            min = keep + 1;
        } else {
            max = keep - 1;
        }
    }
    return best;
}

export function FacetValueName({ className, label }: { className: string; label: string }) {
    const ref = React.useRef<HTMLSpanElement>(null);
    const [displayLabel, setDisplayLabel] = React.useState(label);

    React.useLayoutEffect(() => {
        const element = ref.current;
        if (!element || typeof ResizeObserver === 'undefined') {
            return undefined;
        }

        textContext ??= document.createElement('canvas').getContext('2d');
        const context = textContext;
        if (!context) {
            return undefined;
        }

        const update = () => {
            const width = element.getBoundingClientRect().width;
            if (width > 0) {
                context.font = getComputedStyle(element).font;
                setDisplayLabel(fitLabel(label, width, context));
            }
        };
        const observer = new ResizeObserver(update);
        observer.observe(element);
        document.fonts?.addEventListener('loadingdone', update);
        return () => {
            observer.disconnect();
            document.fonts?.removeEventListener('loadingdone', update);
        };
    }, [label]);

    return <span ref={ref} className={className}>{displayLabel}</span>;
}
