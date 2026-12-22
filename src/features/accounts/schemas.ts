import { z } from 'zod';

import { currencySchema } from '@/lib/currency';

// The same limits as the API's validator.
export const accountSchema = z.object({
  name: z.string().trim().min(1, 'Enter a name.').max(100, 'Use 100 characters or fewer.'),
  type: z.enum(['Everyday', 'Savings', 'CreditCard', 'Cash', 'Investment', 'Other']),
  currency: currencySchema,
  // Text while editing, so "-" and "12." can be typed on the way to a number.
  openingBalance: z
    .string()
    .trim()
    .regex(/^-?\d{1,15}(\.\d{1,4})?$/, 'Enter an amount such as 250 or -99.50, without commas.'),
  description: z.string().trim().max(500, 'Use 500 characters or fewer.'),
});

export type AccountValues = z.infer<typeof accountSchema>;
