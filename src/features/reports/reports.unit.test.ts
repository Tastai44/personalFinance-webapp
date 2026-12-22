import { describe, expect, it } from 'vitest';

import { parsePeriod, periodRange } from './periods';
import { axisTicks } from './ticks';

describe('axisTicks', () => {
  it('uses round steps that reach the largest value', () => {
    expect(axisTicks(1234)).toEqual([0, 250, 500, 750, 1000, 1250]);
    expect(axisTicks(100)).toEqual([0, 20, 40, 60, 80, 100]);
    expect(axisTicks(0.3)).toEqual([0, 0.1, 0.2, 0.3]);
    expect(axisTicks(0)).toEqual([0, 1]);
  });
});

describe('periods', () => {
  const january = { year: 2026, month: 1 };

  it('covers whole months across a new year', () => {
    expect(periodRange('this-month', january)).toEqual({ from: '2026-01-01', to: '2026-01-31' });
    expect(periodRange('last-month', january)).toEqual({ from: '2025-12-01', to: '2025-12-31' });
    expect(periodRange('6-months', january)).toEqual({ from: '2025-08-01', to: '2026-01-31' });
    expect(periodRange('last-year', january)).toEqual({ from: '2025-01-01', to: '2025-12-31' });
  });

  it('falls back to six months for an unknown period', () => {
    expect(parsePeriod(null)).toBe('6-months');
    expect(parsePeriod('toString')).toBe('6-months');
    expect(parsePeriod('last-year')).toBe('last-year');
  });
});
