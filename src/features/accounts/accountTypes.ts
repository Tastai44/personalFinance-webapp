import { Banknote, ChartLine, CreditCard, Landmark, PiggyBank, Wallet, type LucideIcon } from 'lucide-react';

import type { Schema } from '@/services/api/types';

/** Typed as a full record, so a new type in the API is a compile error here until it has a label. */
export const accountTypes: Record<Schema<'AccountType'>, { label: string; icon: LucideIcon }> = {
  Everyday: { label: 'Everyday', icon: Landmark },
  Savings: { label: 'Savings', icon: PiggyBank },
  CreditCard: { label: 'Credit card', icon: CreditCard },
  Cash: { label: 'Cash', icon: Banknote },
  Investment: { label: 'Investment', icon: ChartLine },
  Other: { label: 'Other', icon: Wallet },
};
