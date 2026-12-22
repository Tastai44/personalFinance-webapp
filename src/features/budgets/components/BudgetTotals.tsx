import { Card } from '@/components/ui/card';
import { Figures } from '@/components/ui/figures';
import { formatMoney } from '@/lib/currency';
import type { Schema } from '@/services/api/types';

/** One card per currency: without exchange rates, amounts in different ones cannot be added up. */
export function BudgetTotals({ totals }: { totals: Schema<'CurrencyBudgetPerformance'>[] }) {
  return (
    <div className="mb-6 grid gap-4">
      {totals.map(({ currency, totalBudgeted, totalSpent, totalRemaining }) => {
        const remaining = Number(totalRemaining);
        return (
          <Card key={currency} className="p-5">
            <Figures
              label={`Totals in ${currency}`}
              items={[
                { label: 'Budgeted', value: formatMoney(totalBudgeted, currency) },
                { label: 'Spent', value: formatMoney(totalSpent, currency) },
                {
                  label: remaining < 0 ? 'Over' : 'Left',
                  value: formatMoney(Math.abs(remaining), currency),
                },
              ]}
            />
          </Card>
        );
      })}
    </div>
  );
}
