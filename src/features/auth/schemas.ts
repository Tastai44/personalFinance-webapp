import { z } from 'zod';

// The same limits as the API's validators, so most mistakes are caught before a request is sent.
export const loginSchema = z.object({
  email: z.string().trim().min(1, 'Enter your email.').max(256),
  password: z.string().min(1, 'Enter your password.').max(128),
});

export const registerSchema = z.object({
  displayName: z.string().trim().min(1, 'Enter your name.').max(100, 'Use 100 characters or fewer.'),
  email: z.email('Enter a valid email address.').max(256),
  password: z.string().min(8, 'Use at least 8 characters.').max(128, 'Use 128 characters or fewer.'),
  baseCurrency: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{3}$/, 'Use a three-letter currency code, for example AUD.'),
});

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
