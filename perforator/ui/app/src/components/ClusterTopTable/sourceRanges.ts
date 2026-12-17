// Profile locations do not carry function bounds. Only expand a named,
// brace-delimited definition when its closing brace encloses all sampled lines.
function enclosingBody(lines: string[], name: string, first: number, last: number) {
    const symbol = name.match(/(?:^|::|\.|\s)(\w+)(?:<.*>)?\([^()]*\)(?: const)?$/)?.[1] ?? name.split('.').pop();
    if (!symbol || !/^\w+$/.test(symbol)) {
        return undefined;
    }
    const signature = new RegExp('\\b' + symbol + '\\s*\\(');
    for (let start = first; start >= Math.max(1, first - 100); start--) {
        const text = lines[start - 1];
        if (/^\s*(?:\/\/|\/\*|\*|#)/.test(text)) {
            continue;
        }
        // Ignore calls in conditions, but allow a Go method receiver before the name.
        const declaration = text.trim().replace(/^func\s+\([^)]*\)\s+/, '');
        const index = declaration.search(signature);
        if (index < 0 || !declaration.endsWith('{') || /[()=;{}]|\b(if|while|for|switch|when)\b/.test(declaration.slice(0, index))) {
            continue;
        }
        const close = text.slice(0, text.length - text.trimStart().length) + '}';
        for (let end = start + 1; end <= Math.min(lines.length, start + 200); end++) {
            if (lines[end - 1].trimEnd() === close) {
                if (end >= last) {
                    return { start, end };
                }
                break;
            }
        }
    }
    return undefined;
}

export type SourceRange = { start: number; end: number };

export function sourceRanges(lines: string[], name: string, samples: number[], context: SourceRange[] = []) {
    const ordered = [...samples].sort((a, b) => a - b);
    const body = enclosingBody(lines, name, ordered[0], ordered[ordered.length - 1]);
    // Inline frames can point at unrelated parts of the same file.
    const initial = body ? [body] : ordered.map(n => ({ start: Math.max(1, n - 4), end: Math.min(lines.length, n + 4) }));
    const ranges: SourceRange[] = [];
    for (const range of [...initial, ...context].sort((a, b) => a.start - b.start)) {
        const previous = ranges.at(-1);
        if (previous && range.start <= previous.end + 1) {
            previous.end = Math.max(previous.end, range.end);
        } else {
            ranges.push({ ...range });
        }
    }
    return { ranges, functionStart: body?.start };
}
