import { z } from 'zod';

import { today } from '@/lib/dates';

// The same limits as the API's validators.
const entryFields = {
  amount: z
    .string()
    .trim()
    .regex(/^\d{1,15}(\.\d{1,4})?$/, 'Enter an amount such as 12.50, without commas.')
    .refine((amount) => Number(amount) > 0, 'Enter an amount above zero.'),
  transactionDate: z
    .string()
    .min(1, 'Enter a date.')
    .refine((date) => date <= today(), 'The date cannot be in the future.'),
  description: z.string().trim().max(200, 'Use 200 characters or fewer.'),
  notes: z.string().trim().max(2000, 'Use 2000 characters or fewer.'),
};

export const transactionSchema = z.object({
  type: z.enum(['Expense', 'Income']),
  accountId: z.string().min(1, 'Choose an account.'),
  categoryId: z.string().min(1, 'Choose a category.'),
  ...entryFields,
});

export const transferSchema = z.object({
  fromAccountId: z.string().min(1, 'Choose an account.'),
  toAccountId: z.string().min(1, 'Choose an account.'),
  ...entryFields,
});

export type TransactionValues = z.infer<typeof transactionSchema>;
export type TransferValues = z.infer<typeof transferSchema>;
export type EntryValues = Pick<TransactionValues, keyof typeof entryFields>;

type SavedEntry = {
  amount: number | string;
  transactionDate: string;
  description: string | null;
  notes: string | null;
};

/** The shared fields as the form starts: from the saved entry, or empty and dated today. */
export function entryDefaults(saved?: SavedEntry): EntryValues {
  return {
    amount: saved ? String(saved.amount) : '',
    transactionDate: saved?.transactionDate ?? today(),
    description: saved?.description ?? '',
    notes: saved?.notes ?? '',
  };
}

/** The shared fields as the API wants them. */
export function entryBody({ amount, transactionDate, description, notes }: EntryValues) {
  return {
    amount: Number(amount),
    transactionDate,
    description: description || null,
    notes: notes || null,
  };
}
