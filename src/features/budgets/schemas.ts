import { z } from 'zod';

import { amountSchema, currencySchema } from '@/lib/currency';

export const budgetSchema = z.object({
  categoryId: z.string().min(1, 'Choose a category.'),
  amount: amountSchema,
  currency: currencySchema,
});

export type BudgetValues = z.infer<typeof budgetSchema>;
