import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { Alert } from '@/components/ui/alert';
import { CurrencyInput } from '@/components/ui/currency-input';
import { Dialog } from '@/components/ui/dialog';
import { FormActions } from '@/components/ui/form-actions';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { formatMonth, type Month } from '@/lib/dates';
import { applyApiErrors } from '@/services/api/formErrors';
import type { BudgetResponse, CategoryResponse } from '@/services/api/types';

import { useCreateBudget, useUpdateBudget } from '../api/budgets';
import { budgetSchema, type BudgetValues } from '../schemas';

type BudgetFormDialogProps = {
  month: Month;
  /** The budget to edit; leave out to add a new one. */
  budget?: BudgetResponse;
  /** What a new budget can be for. */
  categories: CategoryResponse[];
  defaultCurrency: string;
  onClose: () => void;
  onDelete?: () => void;
};

export function BudgetFormDialog({
  month,
  budget,
  categories,
  defaultCurrency,
  onClose,
  onDelete,
}: BudgetFormDialogProps) {
  const create = useCreateBudget();
  const update = useUpdateBudget();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<BudgetValues>({
    resolver: zodResolver(budgetSchema),
    defaultValues: {
      categoryId: budget?.categoryId ?? '',
      amount: budget ? String(budget.amount) : '',
      currency: budget?.currency ?? defaultCurrency,
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    const { categoryId, currency } = values;
    const amount = Number(values.amount);
    try {
      if (budget) await update.mutateAsync({ id: budget.id, body: { amount, currency } });
      else await create.mutateAsync({ ...month, categoryId, amount, currency });
      onClose();
    } catch (error) {
      setFormError(applyApiErrors(error, values, setError));
    }
  });

  return (
    <Dialog
      title={budget ? `Edit ${budget.categoryName} budget` : 'Add budget'}
      description={`For ${formatMonth(month)}.`}
      onClose={() => !isSubmitting && onClose()}
    >
      <form onSubmit={onSubmit} noValidate className="grid gap-4">
        {formError && <Alert>{formError}</Alert>}
        {!budget && (
          <FormField
            label="Category"
            error={errors.categoryId?.message}
            hint={categories.length === 0 ? 'Every expense category has a budget this month.' : undefined}
          >
            <Select {...register('categoryId')}>
              <option value="">Choose…</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </Select>
          </FormField>
        )}
        <FormField label="Monthly limit" error={errors.amount?.message}>
          <Input inputMode="decimal" autoComplete="off" {...register('amount')} />
        </FormField>
        <FormField
          label="Currency"
          error={errors.currency?.message}
          hint="Only spending in this currency counts."
        >
          <CurrencyInput {...register('currency')} />
        </FormField>
        <FormActions submitting={isSubmitting} onCancel={onClose} onDelete={onDelete} />
      </form>
    </Dialog>
  );
}
