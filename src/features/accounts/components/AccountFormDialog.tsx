import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { CurrencyInput } from '@/components/ui/currency-input';
import { Dialog } from '@/components/ui/dialog';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { applyApiErrors } from '@/services/api/formErrors';
import type { AccountResponse } from '@/services/api/types';

import { accountTypes } from '../accountTypes';
import { useSaveAccount } from '../api/accounts';
import { accountSchema, type AccountValues } from '../schemas';

type AccountFormDialogProps = {
  /** The account to edit; leave out to add a new one. */
  account?: AccountResponse;
  defaultCurrency: string;
  onClose: () => void;
};

export function AccountFormDialog({ account, defaultCurrency, onClose }: AccountFormDialogProps) {
  const save = useSaveAccount();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AccountValues>({
    resolver: zodResolver(accountSchema),
    defaultValues: {
      name: account?.name ?? '',
      type: account?.type ?? 'Everyday',
      currency: account?.currency ?? defaultCurrency,
      openingBalance: String(account?.openingBalance ?? 0),
      description: account?.description ?? '',
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await save.mutateAsync({
        id: account?.id,
        body: {
          ...values,
          openingBalance: Number(values.openingBalance),
          description: values.description || null,
        },
      });
      onClose();
    } catch (error) {
      setFormError(applyApiErrors(error, values, setError));
    }
  });

  return (
    <Dialog title={account ? 'Edit account' : 'Add account'} onClose={() => !isSubmitting && onClose()}>
      <form onSubmit={onSubmit} noValidate className="grid gap-4">
        {formError && <Alert>{formError}</Alert>}
        <FormField label="Name" error={errors.name?.message}>
          <Input autoComplete="off" {...register('name')} />
        </FormField>
        <FormField label="Type" error={errors.type?.message}>
          <Select {...register('type')}>
            {Object.entries(accountTypes).map(([value, { label }]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField
          label="Currency"
          error={errors.currency?.message}
          hint={account && 'Cannot be changed once the account has transactions.'}
        >
          <CurrencyInput {...register('currency')} />
        </FormField>
        <FormField
          label="Opening balance"
          error={errors.openingBalance?.message}
          hint="Before the first transaction you record. Negative if you owe money."
        >
          {/* No inputMode="decimal": the iPhone's decimal keypad has no minus sign. */}
          <Input autoComplete="off" {...register('openingBalance')} />
        </FormField>
        <FormField label="Description (optional)" error={errors.description?.message}>
          <Textarea {...register('description')} />
        </FormField>
        <div className="mt-2 flex justify-end gap-2">
          <Button type="button" variant="outline" disabled={isSubmitting} onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : 'Save'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
