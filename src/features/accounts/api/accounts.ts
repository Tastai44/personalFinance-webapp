import { useQuery } from '@tanstack/react-query';

import { api } from '@/services/api/client';
import { unwrap } from '@/services/api/errors';
import type { Schema } from '@/services/api/types';
import { useMutationThenRefresh } from '@/services/api/useMutationThenRefresh';

export const accountsKey = ['accounts'] as const;

/** All accounts, archived ones included: people have few, so pages filter instead of asking again. */
export function useAccounts() {
  return useQuery({
    queryKey: accountsKey,
    queryFn: async ({ signal }) =>
      unwrap(await api.GET('/api/accounts', { params: { query: { includeArchived: true } }, signal })),
  });
}

/** Creates an account, or replaces the one with the given id. */
export function useSaveAccount() {
  return useMutationThenRefresh(
    accountsKey,
    async ({ id, body }: { id?: string; body: Schema<'SaveAccountRequest'> }) =>
      unwrap(
        id
          ? await api.PUT('/api/accounts/{id}', { params: { path: { id } }, body })
          : await api.POST('/api/accounts', { body }),
      ),
  );
}

export function useSetAccountArchived() {
  return useMutationThenRefresh(accountsKey, async ({ id, archived }: { id: string; archived: boolean }) => {
    const options = { params: { path: { id } } };
    unwrap(
      archived
        ? await api.POST('/api/accounts/{id}/archive', options)
        : await api.POST('/api/accounts/{id}/unarchive', options),
    );
  });
}

export function useDeleteAccount() {
  return useMutationThenRefresh(accountsKey, async (id: string) => {
    unwrap(await api.DELETE('/api/accounts/{id}', { params: { path: { id } } }));
  });
}
