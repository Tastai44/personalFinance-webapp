import { useState } from 'react';

import { formatMoney } from '@/lib/currency';
import { formatMonth } from '@/lib/dates';
import { cn } from '@/lib/utils';
import type { Schema } from '@/services/api/types';

import { axisTicks } from '../ticks';

type CashFlowChartProps = { currency: string; months: Schema<'MonthCashFlow'>[] };

const series = [
  { key: 'income', label: 'Income', color: 'var(--chart-income)' },
  { key: 'expenses', label: 'Expenses', color: 'var(--chart-expenses)' },
] as const;

/** Two bars per month. Hovering, tapping or focusing a month shows its amounts. */
export function CashFlowChart({ currency, months }: CashFlowChartProps) {
  const [active, setActive] = useState<number | null>(null);
  const ticks = axisTicks(Math.max(...months.flatMap((m) => [Number(m.income), Number(m.expenses)])));
  const top = ticks[ticks.length - 1]!;
  const tickFormat = new Intl.NumberFormat('en', top >= 10_000 ? { notation: 'compact' } : {});
  const shown = active === null ? undefined : months[active];

  return (
    <div>
      <ul className="mb-4 flex gap-4 text-sm" aria-label="Legend">
        {series.map(({ key, label, color }) => (
          <li key={key} className="flex items-center gap-2">
            <span className="size-3 rounded-sm" style={{ backgroundColor: color }} aria-hidden />
            {label}
          </li>
        ))}
      </ul>
      <div
        className="relative ml-12 h-56"
        role="group"
        aria-label={`Income and expenses per month in ${currency}`}
      >
        {ticks.map((tick) => (
          <div
            key={tick}
            aria-hidden
            className="absolute inset-x-0 border-t"
            style={{ bottom: `${(tick / top) * 100}%` }}
          >
            <span className="text-muted-foreground absolute right-full mr-2 -translate-y-1/2 text-xs tabular-nums">
              {tickFormat.format(tick)}
            </span>
          </div>
        ))}
        <div className="absolute inset-0 flex">
          {months.map((month, index) => (
            <div
              key={`${month.year}-${month.month}`}
              role="img"
              tabIndex={0}
              aria-label={`${nameOf(month)}: income ${formatMoney(month.income, currency)}, expenses ${formatMoney(month.expenses, currency)}`}
              className={cn(
                'focus-visible:ring-ring flex h-full flex-1 items-end justify-center gap-0.5 rounded-sm outline-none focus-visible:ring-2',
                active === index && 'bg-foreground/5',
              )}
              onPointerEnter={() => setActive(index)}
              onPointerLeave={() => setActive(null)}
              onFocus={() => setActive(index)}
              onBlur={() => setActive(null)}
            >
              {series.map(({ key, color }) => (
                <div
                  key={key}
                  className={cn('w-[38%] max-w-6 rounded-t', Number(month[key]) > 0 && 'min-h-0.5')}
                  style={{ height: `${(Number(month[key]) / top) * 100}%`, backgroundColor: color }}
                />
              ))}
            </div>
          ))}
        </div>
        {shown && active !== null && (
          <div
            aria-hidden
            className="bg-card pointer-events-none absolute top-0 z-10 rounded-md border px-3 py-2 text-xs whitespace-nowrap shadow-md"
            // Beside the month, on the side with more room.
            style={
              active < months.length / 2
                ? { left: `${((active + 1) / months.length) * 100}%` }
                : { right: `${(1 - active / months.length) * 100}%` }
            }
          >
            <p className="text-muted-foreground mb-1">{nameOf(shown)}</p>
            {series.map(({ key, label, color }) => (
              <p key={key} className="flex items-center gap-2">
                <span className="h-0.5 w-3" style={{ backgroundColor: color }} />
                <span className="font-semibold tabular-nums">{formatMoney(shown[key], currency)}</span>
                <span className="text-muted-foreground">{label}</span>
              </p>
            ))}
          </div>
        )}
      </div>
      <div className="mt-2 ml-12 flex" aria-hidden>
        {months.map((month, index) => (
          <span
            key={`${month.year}-${month.month}`}
            className={cn(
              'text-muted-foreground flex-1 text-center text-xs',
              // Twelve names do not fit side by side on a phone.
              months.length > 6 && index % 2 === 1 && 'invisible sm:visible',
            )}
          >
            {nameOf(month).slice(0, 3)}
          </span>
        ))}
      </div>
    </div>
  );
}

function nameOf({ year, month }: Schema<'MonthCashFlow'>): string {
  return formatMonth({ year: Number(year), month: Number(month) });
}
