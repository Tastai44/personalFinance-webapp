import { addMonths, currentMonth, monthRange, type DateRange, type Month } from '@/lib/dates';

/** The periods on offer. Whole months only, because the chart has one group of bars per month. */
export const periods = {
  'this-month': { label: 'This month', range: (now: Month) => monthRange(now) },
  'last-month': { label: 'Last month', range: (now: Month) => monthRange(addMonths(now, -1)) },
  '3-months': { label: 'Last 3 months', range: (now: Month) => monthRange(addMonths(now, -2), now) },
  '6-months': { label: 'Last 6 months', range: (now: Month) => monthRange(addMonths(now, -5), now) },
  '12-months': { label: 'Last 12 months', range: (now: Month) => monthRange(addMonths(now, -11), now) },
  'last-year': {
    label: 'Last year',
    range: ({ year }: Month) => monthRange({ year: year - 1, month: 1 }, { year: year - 1, month: 12 }),
  },
} satisfies Record<string, { label: string; range: (now: Month) => DateRange }>;

export type Period = keyof typeof periods;

export function parsePeriod(value: string | null): Period {
  return value !== null && Object.hasOwn(periods, value) ? (value as Period) : '6-months';
}

export function periodRange(period: Period, now = currentMonth()): DateRange {
  return periods[period].range(now);
}
