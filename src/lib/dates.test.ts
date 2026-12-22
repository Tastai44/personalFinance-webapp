import { expect, it } from 'vitest';

import { formatDate, today } from './dates';

it('uses the local calendar day, not the UTC one', () => {
  expect(today(new Date(2026, 2, 5, 0, 30))).toBe('2026-03-05');
  expect(today(new Date(2026, 2, 5, 23, 30))).toBe('2026-03-05');
});

it('formats a date without shifting it', () => {
  expect(formatDate('2026-03-05')).toBe('5 Mar 2026');
});
