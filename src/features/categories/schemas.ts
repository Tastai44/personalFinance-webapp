import { z } from 'zod';

// The same limits as the API's validator.
export const categorySchema = z.object({
  name: z.string().trim().min(1, 'Enter a name.').max(50, 'Use 50 characters or fewer.'),
  type: z.enum(['Expense', 'Income']),
  color: z.string().regex(/^#[0-9a-f]{6}$/i, 'Choose a colour.'),
  icon: z.string().min(1, 'Choose an icon.').max(50),
});

export type CategoryValues = z.infer<typeof categorySchema>;
