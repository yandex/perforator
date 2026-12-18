import { expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { ThemeProvider } from '@gravity-ui/uikit';

import { DateRangePicker } from './DateRangePicker';
import { formatIntervalText, parseIntervalText } from './intervalText';


globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
};

const text = '2026-12-18 10:00:12 — 2026-12-18 11:00:34';
const interval = {
    start: new Date(2026, 11, 18, 10, 0, 12).toISOString(),
    end: new Date(2026, 11, 18, 11, 0, 34).toISOString(),
};

it('selects the whole interval on click and copies both boundaries with seconds', async () => {
    const user = userEvent.setup();
    render(<ThemeProvider><DateRangePicker interval={interval}/></ThemeProvider>);
    const input = screen.getByRole<HTMLInputElement>('combobox');
    await user.click(input);
    expect(input.selectionStart).toBe(0);
    expect(input.selectionEnd).toBe(input.value.length);
    const setData = jest.fn();
    expect(fireEvent.copy(input, { clipboardData: { setData } })).toBe(false);
    expect(setData).toHaveBeenCalledWith('text/plain', text);
});

it('accepts a pasted interval after one click without opening the calendar', async () => {
    const user = userEvent.setup();
    const onUpdate = jest.fn();
    render(<ThemeProvider><DateRangePicker interval={{ start: 'now-1h', end: 'now' }} onUpdate={onUpdate}/></ThemeProvider>);
    const input = screen.getByRole('combobox');
    await user.click(input);
    expect(input).toHaveFocus();
    expect(screen.queryByRole('dialog')).toBeNull();
    await user.paste(text);
    expect(onUpdate).toHaveBeenCalledWith(interval);
});

it.each(['dialog', 'start', 'end'])('pastes the Monitoring interval with focus on %s', target => {
    const onUpdate = jest.fn();
    render(<ThemeProvider><DateRangePicker interval={{ start: 'now-1h', end: 'now' }} onUpdate={onUpdate}/></ThemeProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Open calendar' }));
    const focused = target === 'dialog'
        ? screen.getByRole('dialog')
        : screen.getByDisplayValue(target === 'start' ? 'now-1h' : 'now');
    fireEvent.paste(focused, { clipboardData: { getData: () => text } });
    expect(onUpdate).toHaveBeenCalledTimes(1);
    expect(onUpdate).toHaveBeenCalledWith(interval);
    expect(formatIntervalText(interval)).toBe(text);
});

it.each([
    '2026-12-18 10:00:12',
    '2026-02-30 10:00:12 — 2026-12-18 11:00:34',
    '2026-12-18 12:00:12 — 2026-12-18 11:00:34',
])('ignores %s', value => {
    expect(parseIntervalText(value)).toBeUndefined();
});
