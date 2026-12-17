import { expect, it } from '@jest/globals';

import { sourceRanges } from './sourceRanges';


it('shows the enclosing named function even with samples in a nested loop', () => {
    const lines = ['other();', '  void PopBatch(int n) {', '    for (;;) {', '      copy();', '    }', '  }', 'other();'];
    expect(sourceRanges(lines, 'List::PopBatch(int)', [4])).toEqual({ ranges: [{ start: 2, end: 6 }], functionStart: 2 });
});

it('bounds and merges context around scattered samples without hiding inline locations', () => {
    const lines = Array<string>(1000).fill('');
    lines.splice(0, 3, 'func run() {', '    work()', '}');
    expect(sourceRanges(lines, 'main.run', [1000, 2, 8])).toEqual({
        ranges: [{ start: 1, end: 12 }, { start: 996, end: 1000 }], functionStart: undefined,
    });
});

it('does not mistake recursive calls in conditions for the definition', () => {
    const lines = ['int run(int n) {', '  if (run(n - 1)) {', '    work();', '  }', '  return n;', '}'];
    expect(sourceRanges(lines, 'run(int)', [3])).toEqual({ ranges: [{ start: 1, end: 6 }], functionStart: 1 });
    expect(sourceRanges(lines.slice(1), 'run(int)', [2]).functionStart).toBeUndefined();
});

it.each(['//', '/*', '*', '#'])('ignores a commented signature starting with %s', prefix => {
    const lines = [prefix + ' void run() {', 'void other() {', '  work();', '}', '', '', '', '', ''];
    expect(sourceRanges(lines, 'run()', [3])).toEqual({ ranges: [{ start: 1, end: 7 }], functionStart: undefined });
});

it('recognizes Go method receivers', () => {
    expect(sourceRanges(['func (p *Parser) read() {', '    work()', '}'], 'pkg.(*Parser).read', [2]).functionStart).toBe(1);
});

it('merges revealed context with newly loaded samples without shrinking a larger range', () => {
    const context = [{ start: 5, end: 24 }, { start: 25, end: 44 }];
    const lines = Array<string>(80).fill('code');
    expect(sourceRanges(lines, 'run', [10, 48, 77], context).ranges)
        .toEqual([{ start: 5, end: 52 }, { start: 73, end: 80 }]);
    expect(context[0].end).toBe(24);
});
