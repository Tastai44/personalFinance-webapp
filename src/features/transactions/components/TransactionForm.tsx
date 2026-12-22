import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { Alert } from '@/components/ui/alert';
import { FormActions } from '@/components/ui/form-actions';
import { FormField } from '@/components/ui/form-field';
import { Select } from '@/components/ui/select';
import { applyApiErrors } from '@/services/api/formErrors';
import type { AccountResponse, CategoryResponse, TransactionResponse } from '@/services/api/types';

import { useSaveTransaction } from '../api/transactions';
import { entryBody, entryDefaults, transactionSchema, type TransactionValues } from '../schemas';
import { EntryFields } from './EntryFields';

type TransactionFormProps = {
  /** The income or expense to edit; leave out to add a new one. */
  transaction?: TransactionResponse;
  accounts: AccountResponse[];
  categories: CategoryResponse[];
  onClose: () => void;
  onDelete?: () => void;
};

export function TransactionForm({
  transaction,
  accounts,
  categories,
  onClose,
  onDelete,
}: TransactionFormProps) {
  const save = useSaveTransaction();
  const [formError, setFormError] = useState<string | null>(null);
  // Archived ones are only allowed where the transaction already uses them.
  const usableAccounts = accounts.filter((a) => !a.isArchived || a.id === transaction?.accountId);
  // With several, let the user choose: a preselected one is easily the wrong one, unnoticed.
  const onlyAccount = usableAccounts.length === 1 ? usableAccounts[0] : undefined;
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<TransactionValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: transaction?.type === 'Income' ? 'Income' : 'Expense',
      accountId: transaction?.accountId ?? onlyAccount?.id ?? '',
      categoryId: transaction?.categoryId ?? '',
      ...entryDefaults(transaction),
    },
  });
  const type = useWatch({ control, name: 'type' });
  const usableCategories = categories.filter(
    (c) => c.type === type && (!c.isArchived || c.id === transaction?.categoryId),
  );

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const { type, accountId, categoryId } = values;
      await save.mutateAsync({
        id: transaction?.id,
        body: { type, accountId, categoryId, ...entryBody(values) },
      });
      onClose();
    } catch (error) {
      setFormError(applyApiErrors(error, values, setError));
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4">
      {formError && <Alert>{formError}</Alert>}
      <FormField label="Type" error={errors.type?.message}>
        {/* A category belongs to one type, so the chosen one no longer fits. */}
        <Select {...register('type', { onChange: () => setValue('categoryId', '') })}>
          <option value="Expense">Expense</option>
          <option value="Income">Income</option>
        </Select>
      </FormField>
      <FormField label="Category" error={errors.categoryId?.message}>
        <Select {...register('categoryId')}>
          <option value="">Choose…</option>
          {usableCategories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </Select>
      </FormField>
      <FormField label="Account" error={errors.accountId?.message}>
        <Select {...register('accountId')}>
          <option value="">Choose…</option>
          {usableAccounts.map((account) => (
            <option key={account.id} value={account.id}>
              {account.name} ({account.currency})
            </option>
          ))}
        </Select>
      </FormField>
      <EntryFields register={(name) => register(name)} errors={errors} />
      <FormActions submitting={isSubmitting} onCancel={onClose} onDelete={onDelete} />
    </form>
  );
}
