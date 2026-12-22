import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { formatMonth } from '@/lib/dates';
import type { BudgetResponse } from '@/services/api/types';

import { useDeleteBudget } from '../api/budgets';

export function DeleteBudgetDialog({ budget, onClose }: { budget: BudgetResponse; onClose: () => void }) {
  const remove = useDeleteBudget();
  const month = formatMonth({ year: Number(budget.year), month: Number(budget.month) });
  return (
    <ConfirmDialog
      title={`Delete ${budget.categoryName} budget?`}
      description={`Only the limit for ${month} is removed. Your transactions stay.`}
      confirmLabel={remove.isPending ? 'Deleting…' : 'Delete'}
      pending={remove.isPending}
      error={remove.error}
      onConfirm={() => remove.mutate(budget.id, { onSuccess: onClose })}
      onClose={onClose}
    />
  );
}
