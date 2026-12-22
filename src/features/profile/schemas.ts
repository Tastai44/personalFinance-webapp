import { z } from 'zod';

import { displayNameSchema, newPasswordSchema } from '@/features/auth/schemas';
import { currencySchema } from '@/lib/currency';

export const profileSchema = z.object({
  displayName: displayNameSchema,
  baseCurrency: currencySchema,
});

export const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password.').max(128),
    newPassword: newPasswordSchema,
    // There is no password reset, so a typo here would lock the user out.
    repeatPassword: z.string(),
  })
  .refine((values) => values.newPassword !== values.currentPassword, {
    path: ['newPassword'],
    message: 'The new password must be different from the current one.',
  })
  .refine((values) => values.newPassword === values.repeatPassword, {
    path: ['repeatPassword'],
    message: 'The two passwords are not the same.',
  });

export type ProfileValues = z.infer<typeof profileSchema>;
export type PasswordValues = z.infer<typeof passwordSchema>;
