import { expect, it } from 'vitest';

import { addMonths, formatDate, formatMonth, monthKey, parseMonth, today } from './dates';

it('uses the local calendar day, not the UTC one', () => {
  expect(today(new Date(2026, 2, 5, 0, 30))).toBe('2026-03-05');
  expect(today(new Date(2026, 2, 5, 23, 30))).toBe('2026-03-05');
});

it('formats a date without shifting it', () => {
  expect(formatDate('2026-03-05')).toBe('5 Mar 2026');
});

it('moves between months across years', () => {
  expect(addMonths({ year: 2026, month: 1 }, -1)).toEqual({ year: 2025, month: 12 });
  expect(addMonths({ year: 2026, month: 12 }, 1)).toEqual({ year: 2027, month: 1 });
});

it('reads and writes months, refusing nonsense', () => {
  expect(monthKey({ year: 2026, month: 3 })).toBe('2026-03');
  expect(parseMonth('2026-03')).toEqual({ year: 2026, month: 3 });
  expect(formatMonth({ year: 2026, month: 3 })).toBe('March 2026');
  for (const bad of [null, '', '2026-13', '2026-00', '1066-10', 'march']) expect(parseMonth(bad)).toBeNull();
});
