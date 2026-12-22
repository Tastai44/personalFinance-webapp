import { Link } from 'react-router';

import { formatMoney } from '@/lib/currency';
import type { DateRange } from '@/lib/dates';
import type { Schema } from '@/services/api/types';

type CategorySpendingProps = { spending: Schema<'CurrencyCategorySpending'>; range: DateRange };

/** Largest first. Every bar has its amount beside it, so this needs no axis, legend or tooltip. */
export function CategorySpending({ spending: { currency, categories }, range }: CategorySpendingProps) {
  const largest = Math.max(...categories.map((category) => Number(category.amount)));
  return (
    <ul className="grid gap-4" aria-label="Spending by category">
      {categories.map(({ categoryId, categoryName, amount, percentageOfTotal }) => (
        <li key={categoryId} className="grid gap-1.5 text-sm">
          <div className="flex justify-between gap-3">
            <Link
              to={`/transactions?${new URLSearchParams({ type: 'Expense', category: categoryId, ...range })}`}
              className="min-w-0 font-medium break-words underline-offset-4 hover:underline"
            >
              {categoryName}
            </Link>
            <span className="shrink-0 tabular-nums">
              {formatMoney(amount, currency)}{' '}
              <span className="text-muted-foreground">({Math.round(Number(percentageOfTotal))}%)</span>
            </span>
          </div>
          <div
            aria-hidden
            className="h-2 min-w-0.5 rounded-r"
            style={{
              width: `${(Number(amount) / largest) * 100}%`,
              backgroundColor: 'var(--chart-expenses)',
            }}
          />
        </li>
      ))}
    </ul>
  );
}
