import { useQuery } from '@tanstack/react-query';

import type { Month } from '@/lib/dates';
import { api } from '@/services/api/client';
import { unwrap } from '@/services/api/errors';
import type { Schema } from '@/services/api/types';
import { useMutationThenRefresh } from '@/services/api/useMutationThenRefresh';

/** One month's budgets with their spending, and totals per currency. */
export function useMonthBudgets({ year, month }: Month) {
  return useQuery({
    queryKey: ['budgets', year, month],
    queryFn: async ({ signal }) =>
      unwrap(
        await api.GET('/api/reports/budget-performance', {
          params: { query: { Year: year, Month: month } },
          signal,
        }),
      ),
  });
}

export function useCreateBudget() {
  return useMutationThenRefresh(async (body: Schema<'CreateBudgetRequest'>) =>
    unwrap(await api.POST('/api/budgets', { body })),
  );
}

export function useUpdateBudget() {
  return useMutationThenRefresh(async ({ id, body }: { id: string; body: Schema<'UpdateBudgetRequest'> }) =>
    unwrap(await api.PUT('/api/budgets/{id}', { params: { path: { id } }, body })),
  );
}

export function useDeleteBudget() {
  return useMutationThenRefresh(async (id: string) => {
    unwrap(await api.DELETE('/api/budgets/{id}', { params: { path: { id } } }));
  });
}

/** Copies the budgets of one month to another; budgets already there stay as they are. */
export function useCopyBudgets() {
  return useMutationThenRefresh(async ({ from, to }: { from: Month; to: Month }) =>
    unwrap(
      await api.POST('/api/budgets/copy', {
        body: { fromYear: from.year, fromMonth: from.month, toYear: to.year, toMonth: to.month },
      }),
    ),
  );
}
