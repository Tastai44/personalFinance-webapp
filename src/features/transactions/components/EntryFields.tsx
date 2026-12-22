import type { UseFormRegisterReturn } from 'react-hook-form';

import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { today } from '@/lib/dates';

import type { EntryValues } from '../schemas';

type EntryFieldsProps = {
  register: (name: keyof EntryValues) => UseFormRegisterReturn;
  errors: Partial<Record<keyof EntryValues, { message?: string }>>;
};

/** What income, expenses and transfers have in common. */
export function EntryFields({ register, errors }: EntryFieldsProps) {
  return (
    <>
      <div className="grid grid-cols-2 items-start gap-4">
        <FormField label="Amount" error={errors.amount?.message}>
          <Input inputMode="decimal" autoComplete="off" {...register('amount')} />
        </FormField>
        <FormField label="Date" error={errors.transactionDate?.message}>
          <Input type="date" max={today()} {...register('transactionDate')} />
        </FormField>
      </div>
      <FormField label="Description (optional)" error={errors.description?.message}>
        <Input autoComplete="off" {...register('description')} />
      </FormField>
      <FormField label="Notes (optional)" error={errors.notes?.message}>
        <Textarea {...register('notes')} />
      </FormField>
    </>
  );
}
