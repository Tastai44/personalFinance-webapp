import { Card } from '@/components/ui/card';
import { formatMoney } from '@/lib/currency';
import type { Schema } from '@/services/api/types';

/** One card per currency: without exchange rates, amounts in different ones cannot be added up. */
export function BudgetTotals({ totals }: { totals: Schema<'CurrencyBudgetPerformance'>[] }) {
  return (
    <div className="mb-6 grid gap-4">
      {totals.map(({ currency, totalBudgeted, totalSpent, totalRemaining }) => {
        const remaining = Number(totalRemaining);
        const figures = [
          { label: 'Budgeted', amount: totalBudgeted },
          { label: 'Spent', amount: totalSpent },
          { label: remaining < 0 ? 'Over' : 'Left', amount: Math.abs(remaining) },
        ];
        return (
          <Card key={currency} className="p-5">
            <dl aria-label={`Totals in ${currency}`} className="flex flex-wrap gap-x-10 gap-y-3">
              {figures.map(({ label, amount }) => (
                <div key={label}>
                  <dt className="text-muted-foreground text-sm">{label}</dt>
                  <dd className="text-xl font-semibold">{formatMoney(amount, currency)}</dd>
                </div>
              ))}
            </dl>
          </Card>
        );
      })}
    </div>
  );
}
