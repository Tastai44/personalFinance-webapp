import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { Alert } from '@/components/ui/alert';
import { FormActions } from '@/components/ui/form-actions';
import { FormField } from '@/components/ui/form-field';
import { Select } from '@/components/ui/select';
import { applyApiErrors } from '@/services/api/formErrors';
import type { AccountResponse, TransferResponse } from '@/services/api/types';

import { useSaveTransfer } from '../api/transactions';
import { entryBody, entryDefaults, transferSchema, type TransferValues } from '../schemas';
import { EntryFields } from './EntryFields';

type TransferFormProps = {
  /** The transfer to edit; leave out to add a new one. */
  transfer?: TransferResponse;
  accounts: AccountResponse[];
  onClose: () => void;
  onDelete?: () => void;
};

export function TransferForm({ transfer, accounts, onClose, onDelete }: TransferFormProps) {
  const save = useSaveTransfer();
  const [formError, setFormError] = useState<string | null>(null);
  // Archived accounts are only allowed on the side that already uses them.
  const fromAccounts = accounts.filter((a) => !a.isArchived || a.id === transfer?.fromAccountId);
  /** The API has no exchange rates, so both accounts need the same currency. */
  const targetsFor = (fromId: string) => {
    const from = accounts.find((a) => a.id === fromId);
    return accounts.filter(
      (a) =>
        a.id !== fromId && a.currency === from?.currency && (!a.isArchived || a.id === transfer?.toAccountId),
    );
  };
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    getValues,
    control,
    formState: { errors, isSubmitting },
  } = useForm<TransferValues>({
    resolver: zodResolver(transferSchema),
    defaultValues: {
      fromAccountId: transfer?.fromAccountId ?? '',
      toAccountId: transfer?.toAccountId ?? '',
      ...entryDefaults(transfer),
    },
  });
  const fromId = useWatch({ control, name: 'fromAccountId' });
  const toAccounts = targetsFor(fromId);

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const { fromAccountId, toAccountId } = values;
      await save.mutateAsync({
        id: transfer?.id,
        body: { fromAccountId, toAccountId, ...entryBody(values) },
      });
      onClose();
    } catch (error) {
      setFormError(applyApiErrors(error, values, setError));
    }
  });

  const onFromChange = (event: { target: { value: string } }) => {
    if (!targetsFor(event.target.value).some((a) => a.id === getValues('toAccountId'))) {
      setValue('toAccountId', '');
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4">
      {formError && <Alert>{formError}</Alert>}
      <FormField label="From" error={errors.fromAccountId?.message}>
        <Select {...register('fromAccountId', { onChange: onFromChange })}>
          <option value="">Choose…</option>
          {fromAccounts.map((account) => (
            <option key={account.id} value={account.id}>
              {account.name} ({account.currency})
            </option>
          ))}
        </Select>
      </FormField>
      <FormField
        label="To"
        error={errors.toAccountId?.message}
        hint={
          fromId && toAccounts.length === 0
            ? 'You have no other account in this currency.'
            : 'Only accounts in the same currency.'
        }
      >
        <Select disabled={!fromId} {...register('toAccountId')}>
          <option value="">Choose…</option>
          {toAccounts.map((account) => (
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
