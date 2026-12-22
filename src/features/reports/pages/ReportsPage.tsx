import { ChartPie } from 'lucide-react';
import { useSearchParams } from 'react-router';

import { EmptyState } from '@/components/feedback/EmptyState';
import { LoadError } from '@/components/feedback/LoadError';
import { Loading } from '@/components/feedback/Loading';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Figures } from '@/components/ui/figures';
import { FormField } from '@/components/ui/form-field';
import { Select } from '@/components/ui/select';
import { useAuth } from '@/features/auth/AuthContext';
import { formatMoney } from '@/lib/currency';
import type { DateRange } from '@/lib/dates';
import { cn } from '@/lib/utils';
import type { Schema } from '@/services/api/types';

import { useCashFlow, useCategorySpending } from '../api/reports';
import { CashFlowChart } from '../components/CashFlowChart';
import { CashFlowTable } from '../components/CashFlowTable';
import { CategorySpending } from '../components/CategorySpending';
import { parsePeriod, periodRange, periods } from '../periods';

export function ReportsPage() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const period = parsePeriod(params.get('period'));
  const range = periodRange(period);
  const cashFlow = useCashFlow(range);
  const spending = useCategorySpending(range);

  const currencies = cashFlow.data?.currencies ?? [];
  const chosen =
    currencies.find((c) => c.currency === params.get('currency')) ??
    currencies.find((c) => c.currency === user?.baseCurrency) ??
    currencies[0];
  const failed = [cashFlow, spending].filter((query) => query.isError);

  const setParam = (name: string, value: string) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.set(name, value);
        return next;
      },
      { preventScrollReset: true },
    );

  return (
    <>
      <PageHeader title="Reports" />
      <div className="mb-6 flex gap-4">
        <div className="w-44">
          <FormField label="Period">
            <Select value={period} onChange={(event) => setParam('period', event.target.value)}>
              {Object.entries(periods).map(([value, { label }]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </FormField>
        </div>
        {chosen && currencies.length > 1 && (
          <div className="w-28">
            <FormField label="Currency">
              <Select value={chosen.currency} onChange={(event) => setParam('currency', event.target.value)}>
                {currencies.map(({ currency }) => (
                  <option key={currency}>{currency}</option>
                ))}
              </Select>
            </FormField>
          </div>
        )}
      </div>

      {cashFlow.data && spending.data ? (
        chosen ? (
          // While another period loads, the previous one stays in place, dimmed.
          <div
            className={cn(
              'grid gap-6',
              (cashFlow.isPlaceholderData || spending.isPlaceholderData) && 'opacity-60',
            )}
          >
            <Report
              cashFlow={chosen}
              spending={spending.data.currencies.find((c) => c.currency === chosen.currency)}
              range={range}
            />
          </div>
        ) : (
          <EmptyState
            icon={ChartPie}
            title="Nothing to report"
            description="There are no income or expenses in this period."
          />
        )
      ) : failed[0] ? (
        <LoadError error={failed[0].error} onRetry={() => failed.forEach((query) => void query.refetch())} />
      ) : (
        <Loading />
      )}
    </>
  );
}

type ReportProps = {
  cashFlow: Schema<'CurrencyCashFlow'>;
  spending?: Schema<'CurrencyCategorySpending'>;
  range: DateRange;
};

function Report({ cashFlow, spending, range }: ReportProps) {
  const { currency, months, totalIncome, totalExpenses, netCashFlow } = cashFlow;
  const severalMonths = months.length > 1;
  const figures = [
    { label: 'Income', value: formatMoney(totalIncome, currency) },
    { label: 'Expenses', value: formatMoney(totalExpenses, currency) },
    { label: 'Net', value: formatMoney(netCashFlow, currency) },
  ];
  if (severalMonths) {
    const average = Number((Number(totalExpenses) / months.length).toFixed(2));
    figures.push({ label: 'Average expenses per month', value: formatMoney(average, currency) });
  }
  return (
    <>
      <Card className="p-5">
        <Figures label={`Totals in ${currency}`} items={figures} />
      </Card>
      {severalMonths && (
        <Card>
          <CardHeader>
            <CardTitle>Income and expenses ({currency})</CardTitle>
          </CardHeader>
          <CardContent>
            <CashFlowChart currency={currency} months={months} />
            <CashFlowTable currency={currency} months={months} />
          </CardContent>
        </Card>
      )}
      <Card>
        <CardHeader>
          <CardTitle>Spending by category ({currency})</CardTitle>
        </CardHeader>
        <CardContent>
          {spending ? (
            <CategorySpending spending={spending} range={range} />
          ) : (
            <p className="text-muted-foreground text-sm">No expenses in this period.</p>
          )}
        </CardContent>
      </Card>
    </>
  );
}
