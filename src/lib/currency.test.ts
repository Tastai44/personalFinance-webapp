import { describe, expect, it } from 'vitest';

import { formatMoney } from './currency';

// Intl puts a no-break space after the code.
const format = (amount: number | string, currency: string) =>
  formatMoney(amount, currency).replace(/\u00a0/g, ' ');

describe('formatMoney', () => {
  it('uses the usual number of decimals for the currency', () => {
    expect(format(1234.5, 'AUD')).toBe('AUD 1,234.50');
    expect(format(1234, 'JPY')).toBe('JPY 1,234');
  });

  it('keeps the sign and extra decimals', () => {
    expect(format(-20, 'THB')).toBe('-THB 20.00');
    expect(format('0.1234', 'USD')).toBe('USD 0.1234');
  });
});
