import { Wallet } from 'lucide-react';
import { Link } from 'react-router';

import { EmptyState } from '@/components/feedback/EmptyState';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Figures } from '@/components/ui/figures';
import { useMonthBudgets } from '@/features/budgets/api/budgets';
import { BudgetProgress } from '@/features/budgets/components/BudgetProgress';
import { useCategories } from '@/features/categories/api/categories';
import { useAccountBalances, useMonthlySummary } from '@/features/reports/api/reports';
import { useTransactions } from '@/features/transactions/api/transactions';
import { TransactionSummary } from '@/features/transactions/components/TransactionSummary';
import { formatMoney } from '@/lib/currency';
import { currentMonth, formatDate, formatMonth } from '@/lib/dates';
import type { BudgetResponse, Schema } from '@/services/api/types';

import { DashboardCard } from '../components/DashboardCard';

export function DashboardPage() {
  const balances = useAccountBalances();

  if (balances.data?.accounts.length === 0) {
    return (
      <>
        <PageHeader title="Dashboard" />
        <EmptyState
          icon={Wallet}
          title="Welcome! Start with an account"
          description="Add the places you keep money. Your balances and spending then show up here."
          action={
            <Button asChild>
              <Link to="/accounts">Go to accounts</Link>
            </Button>
          }
        />
      </>
    );
  }

  return (
    <>
      <PageHeader title="Dashboard" />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <DashboardCard title="Net worth" link={{ to: '/accounts', label: 'All accounts' }} query={balances}>
          {(data) => <NetWorth {...data} />}
        </DashboardCard>
        <ThisMonth />
        <BudgetsToWatch />
        <RecentTransactions />
      </div>
    </>
  );
}

function NetWorth({ totals, accounts }: Schema<'AccountBalancesResponse'>) {
  // Net worth counts money left in archived accounts, so show those too.
  const shown = accounts.filter((account) => !account.isArchived || Number(account.balance) !== 0);
  return (
    <>
      {totals.map(({ currency, netWorth, assets, liabilities }) => (
        <div key={currency} className="mb-4">
          <p className="text-3xl font-semibold break-words">{formatMoney(netWorth, currency)}</p>
          {Number(liabilities) > 0 && (
            <p className="text-muted-foreground text-sm">
              {formatMoney(assets, currency)} owned, {formatMoney(liabilities, currency)} owed
            </p>
          )}
        </div>
      ))}
      <ul className="divide-y border-t text-sm" aria-label="Account balances">
        {shown.map(({ accountId, name, currency, balance, isArchived }) => (
          <li key={accountId} className="flex justify-between gap-3 py-2">
            <span className="min-w-0 break-words">
              {name}
              {isArchived && <span className="text-muted-foreground"> (archived)</span>}
            </span>
            <span className="shrink-0 tabular-nums">{formatMoney(balance, currency)}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

function ThisMonth() {
  const month = currentMonth();
  const summary = useMonthlySummary(month);
  return (
    <DashboardCard title={formatMonth(month)} link={{ to: '/reports', label: 'Reports' }} query={summary}>
      {({ currencies }) =>
        currencies.length === 0 ? (
          <Nothing>No income or expenses yet this month.</Nothing>
        ) : (
          <div className="grid gap-5">
            {currencies.map(({ currency, totalIncome, totalExpenses, netCashFlow, highestExpense }) => (
              <div key={currency}>
                <Figures
                  label={`This month in ${currency}`}
                  items={[
                    { label: 'Income', value: formatMoney(totalIncome, currency) },
                    { label: 'Expenses', value: formatMoney(totalExpenses, currency) },
                    { label: 'Net', value: formatMoney(netCashFlow, currency) },
                  ]}
                />
                {highestExpense && (
                  <p className="text-muted-foreground mt-3 text-sm break-words">
                    Largest expense: {highestExpense.description || highestExpense.categoryName},{' '}
                    {formatMoney(highestExpense.amount, currency)} on{' '}
                    {formatDate(highestExpense.transactionDate)}
                  </p>
                )}
              </div>
            ))}
          </div>
        )
      }
    </DashboardCard>
  );
}

function BudgetsToWatch() {
  const budgets = useMonthBudgets(currentMonth());
  const categories = useCategories();
  return (
    <DashboardCard title="Budgets to watch" link={{ to: '/budgets', label: 'All budgets' }} query={budgets}>
      {({ budgets: all }) => {
        const watched = all.filter((budget) => budget.status !== 'OnTrack').sort(byUtilisation);
        if (all.length === 0) return <Nothing>No budgets for this month.</Nothing>;
        if (watched.length === 0) return <Nothing>All your budgets are on track.</Nothing>;
        return (
          <ul className="grid gap-5" aria-label="Budgets to watch">
            {watched.map((budget) => (
              <li key={budget.id} className="flex items-start gap-3 text-sm">
                <BudgetProgress
                  budget={budget}
                  category={categories.data?.find((category) => category.id === budget.categoryId)}
                />
              </li>
            ))}
          </ul>
        );
      }}
    </DashboardCard>
  );
}

const byUtilisation = (a: BudgetResponse, b: BudgetResponse) =>
  Number(b.utilisationPercent) - Number(a.utilisationPercent);

function RecentTransactions() {
  const recent = useTransactions({ PageSize: 5 });
  const categories = useCategories();
  return (
    <DashboardCard
      title="Recent transactions"
      link={{ to: '/transactions', label: 'All transactions' }}
      query={recent}
    >
      {({ items }) =>
        items.length === 0 ? (
          <Nothing>No transactions yet.</Nothing>
        ) : (
          <ul className="divide-y" aria-label="Recent transactions">
            {items.map((transaction) => (
              <li key={transaction.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <TransactionSummary
                  transaction={transaction}
                  category={categories.data?.find((category) => category.id === transaction.categoryId)}
                />
              </li>
            ))}
          </ul>
        )
      }
    </DashboardCard>
  );
}

function Nothing({ children }: { children: string }) {
  return <p className="text-muted-foreground text-sm">{children}</p>;
}
