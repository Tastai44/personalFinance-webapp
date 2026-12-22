import { formatMoney } from '@/lib/currency';
import { formatMonth } from '@/lib/dates';
import type { Schema } from '@/services/api/types';

type CashFlowTableProps = { currency: string; months: Schema<'MonthCashFlow'>[] };

/** The chart's numbers, plus how spending changed from month to month. */
export function CashFlowTable({ currency, months }: CashFlowTableProps) {
  return (
    <details className="mt-4 text-sm">
      <summary className="text-primary w-fit cursor-pointer font-medium">Show as a table</summary>
      {/* Focusable, so that the keyboard can scroll it sideways on a narrow screen. */}
      <div className="mt-3 overflow-x-auto" tabIndex={0} role="region" aria-label="Table of months">
        <table className="w-full text-right whitespace-nowrap tabular-nums">
          <thead className="text-muted-foreground border-b">
            <tr>
              <th className="py-2 pr-4 text-left font-medium">Month</th>
              <th className="px-4 py-2 font-medium">Income</th>
              <th className="px-4 py-2 font-medium">Expenses</th>
              <th className="px-4 py-2 font-medium">Net</th>
              <th className="py-2 pl-4 font-medium">Change in expenses</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {months.map((row, index) => {
              const previous = months[index - 1];
              return (
                <tr key={`${row.year}-${row.month}`}>
                  <th className="py-2 pr-4 text-left font-normal">
                    {formatMonth({ year: Number(row.year), month: Number(row.month) })}
                  </th>
                  <td className="px-4 py-2">{formatMoney(row.income, currency)}</td>
                  <td className="px-4 py-2">{formatMoney(row.expenses, currency)}</td>
                  <td className="px-4 py-2">{formatMoney(row.netCashFlow, currency)}</td>
                  <td className="py-2 pl-4">
                    {previous ? change(Number(row.expenses) - Number(previous.expenses), currency) : '–'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </details>
  );
}

function change(amount: number, currency: string): string {
  // Subtracting floats can leave a tail such as 0.30000000000000004; the API has four decimals.
  const rounded = Number(amount.toFixed(4));
  return `${rounded > 0 ? '+' : ''}${formatMoney(rounded, currency)}`;
}
