import { z } from 'zod';

import { currencySchema } from '@/lib/currency';

// The same limits as the API's validators, so most mistakes are caught before a request is sent.
export const loginSchema = z.object({
  email: z.string().trim().min(1, 'Enter your email.').max(256),
  password: z.string().min(1, 'Enter your password.').max(128),
});

export const displayNameSchema = z
  .string()
  .trim()
  .min(1, 'Enter your name.')
  .max(100, 'Use 100 characters or fewer.');

export const newPasswordSchema = z
  .string()
  .min(8, 'Use at least 8 characters.')
  .max(128, 'Use 128 characters or fewer.');

export const registerSchema = z.object({
  displayName: displayNameSchema,
  email: z.email('Enter a valid email address.').max(256),
  password: newPasswordSchema,
  baseCurrency: currencySchema,
});

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
