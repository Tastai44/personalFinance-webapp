import { keepPreviousData, useQuery } from '@tanstack/react-query';

import type { DateRange, Month } from '@/lib/dates';
import { api } from '@/services/api/client';
import { unwrap } from '@/services/api/errors';

/** Income and expenses per month, months without any included. */
export function useCashFlow({ from, to }: DateRange) {
  return useQuery({
    queryKey: ['reports', 'cash-flow', from, to],
    queryFn: async ({ signal }) =>
      unwrap(
        await api.GET('/api/reports/income-vs-expenses', {
          params: { query: { From: from, To: to } },
          signal,
        }),
      ),
    placeholderData: keepPreviousData,
  });
}

/** Expenses per category, largest first. */
export function useCategorySpending({ from, to }: DateRange) {
  return useQuery({
    queryKey: ['reports', 'category-spending', from, to],
    queryFn: async ({ signal }) =>
      unwrap(
        await api.GET('/api/reports/category-spending', {
          params: { query: { From: from, To: to } },
          signal,
        }),
      ),
    placeholderData: keepPreviousData,
  });
}

export function useMonthlySummary({ year, month }: Month) {
  return useQuery({
    queryKey: ['reports', 'monthly-summary', year, month],
    queryFn: async ({ signal }) =>
      unwrap(
        await api.GET('/api/reports/monthly-summary', {
          params: { query: { Year: year, Month: month } },
          signal,
        }),
      ),
  });
}

/** Every account's balance, with net worth per currency. */
export function useAccountBalances() {
  return useQuery({
    queryKey: ['reports', 'account-balances'],
    queryFn: async ({ signal }) => unwrap(await api.GET('/api/reports/account-balances', { signal })),
  });
}
