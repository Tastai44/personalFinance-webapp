import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '@/services/api/client';
import { unwrap } from '@/services/api/errors';
import type { Schema } from '@/services/api/types';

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
  return useAccountMutation(async ({ id, body }: { id?: string; body: Schema<'SaveAccountRequest'> }) =>
    unwrap(
      id
        ? await api.PUT('/api/accounts/{id}', { params: { path: { id } }, body })
        : await api.POST('/api/accounts', { body }),
    ),
  );
}

export function useSetAccountArchived() {
  return useAccountMutation(async ({ id, archived }: { id: string; archived: boolean }) => {
    const options = { params: { path: { id } } };
    unwrap(
      archived
        ? await api.POST('/api/accounts/{id}/archive', options)
        : await api.POST('/api/accounts/{id}/unarchive', options),
    );
  });
}

export function useDeleteAccount() {
  return useAccountMutation(async (id: string) => {
    unwrap(await api.DELETE('/api/accounts/{id}', { params: { path: { id } } }));
  });
}

/** A mutation that finishes once the list shows its result. */
function useAccountMutation<Input, Output>(mutationFn: (input: Input) => Promise<Output>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: accountsKey }),
  });
}
