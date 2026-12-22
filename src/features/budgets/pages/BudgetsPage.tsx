import { Copy, PiggyBank, Plus } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router';

import { EmptyState } from '@/components/feedback/EmptyState';
import { LoadError } from '@/components/feedback/LoadError';
import { Loading } from '@/components/feedback/Loading';
import { PageHeader } from '@/components/layout/PageHeader';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useAuth } from '@/features/auth/AuthContext';
import { useCategories } from '@/features/categories/api/categories';
import { addMonths, currentMonth, formatMonth, monthKey, parseMonth, type Month } from '@/lib/dates';
import { errorMessage } from '@/services/api/errors';
import type { BudgetResponse, Schema } from '@/services/api/types';

import { useCopyBudgets, useMonthBudgets } from '../api/budgets';
import { BudgetFormDialog } from '../components/BudgetFormDialog';
import { BudgetRow } from '../components/BudgetRow';
import { BudgetTotals } from '../components/BudgetTotals';
import { DeleteBudgetDialog } from '../components/DeleteBudgetDialog';
import { MonthPicker } from '../components/MonthPicker';

export function BudgetsPage() {
  const [params, setParams] = useSearchParams();
  const month = parseMonth(params.get('month')) ?? currentMonth();
  // The key starts each month afresh, so messages about one month never show under another.
  return (
    <MonthBudgets
      key={monthKey(month)}
      month={month}
      onMonthChange={(next) => setParams({ month: monthKey(next) }, { preventScrollReset: true })}
    />
  );
}

type OpenDialog = { kind: 'add' } | { kind: 'edit' | 'delete'; budget: BudgetResponse };

type MonthBudgetsProps = { month: Month; onMonthChange: (month: Month) => void };

function MonthBudgets({ month, onMonthChange }: MonthBudgetsProps) {
  const { user } = useAuth();
  const performance = useMonthBudgets(month);
  const categories = useCategories();
  const copy = useCopyBudgets();
  const [dialog, setDialog] = useState<OpenDialog | null>(null);

  const closeDialog = () => setDialog(null);
  const previous = addMonths(month, -1);
  const { budgets, totals } = performance.data ?? {};
  const ready = budgets && totals && categories.data;
  const failed = [performance, categories].filter((query) => query.isError);
  const budgeted = new Set(budgets?.map((budget) => budget.categoryId));
  const available = (categories.data ?? []).filter(
    (category) => category.type === 'Expense' && !category.isArchived && !budgeted.has(category.id),
  );

  return (
    <>
      <PageHeader
        title="Budgets"
        actions={
          ready && (
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                disabled={copy.isPending}
                onClick={() => copy.mutate({ from: previous, to: month })}
              >
                <Copy aria-hidden /> Copy last month
              </Button>
              <Button onClick={() => setDialog({ kind: 'add' })}>
                <Plus aria-hidden /> Add budget
              </Button>
            </div>
          )
        }
      />
      <MonthPicker month={month} onChange={onMonthChange} />
      {copy.error && <Alert className="mb-4">{errorMessage(copy.error)}</Alert>}
      <p role="status" className="text-muted-foreground mb-4 text-sm empty:hidden">
        {copy.data && copyResult(copy.data, previous)}
      </p>

      {ready ? (
        budgets.length === 0 ? (
          <EmptyState
            icon={PiggyBank}
            title={`No budgets for ${formatMonth(month)}`}
            description="Set a monthly limit for a category, or copy last month's budgets."
          />
        ) : (
          <>
            <BudgetTotals totals={totals} />
            <Card className="overflow-hidden">
              <ul className="divide-y" aria-label="Budgets">
                {budgets.map((budget) => (
                  <BudgetRow
                    key={budget.id}
                    budget={budget}
                    category={categories.data.find((category) => category.id === budget.categoryId)}
                    onOpen={() => setDialog({ kind: 'edit', budget })}
                  />
                ))}
              </ul>
            </Card>
          </>
        )
      ) : failed[0] ? (
        <LoadError error={failed[0].error} onRetry={() => failed.forEach((query) => void query.refetch())} />
      ) : (
        <Loading />
      )}

      {(dialog?.kind === 'add' || dialog?.kind === 'edit') && (
        <BudgetFormDialog
          month={month}
          budget={dialog.kind === 'edit' ? dialog.budget : undefined}
          categories={available}
          defaultCurrency={user?.baseCurrency ?? ''}
          onClose={closeDialog}
          onDelete={dialog.kind === 'edit' ? () => setDialog({ ...dialog, kind: 'delete' }) : undefined}
        />
      )}
      {dialog?.kind === 'delete' && <DeleteBudgetDialog budget={dialog.budget} onClose={closeDialog} />}
    </>
  );
}

function copyResult({ created, skippedCount }: Schema<'CopyBudgetsResponse'>, from: Month): string {
  const skipped = Number(skippedCount);
  const copied = `Copied ${created.length} ${created.length === 1 ? 'budget' : 'budgets'} from ${formatMonth(from)}.`;
  return skipped === 0
    ? copied
    : `${copied} Skipped ${skipped}: already set for this month, or the category is archived.`;
}
