import { z } from 'zod';

/** Suggestions only: any three-letter code is accepted. */
export const COMMON_CURRENCIES = ['AUD', 'THB', 'USD', 'EUR', 'GBP', 'NZD', 'SGD', 'JPY'];

export const currencySchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z]{3}$/, 'Use a three-letter currency code, for example AUD.');

/**
 * "AUD 1,234.50". The code rather than a symbol, because "$" is ambiguous as soon as someone has
 * accounts in two dollar currencies. The API keeps four decimals; extra ones are shown, not rounded away.
 */
export function formatMoney(amount: number | string, currency: string): string {
  return new Intl.NumberFormat('en', {
    style: 'currency',
    currency,
    currencyDisplay: 'code',
    maximumFractionDigits: 4,
  }).format(Number(amount));
}
