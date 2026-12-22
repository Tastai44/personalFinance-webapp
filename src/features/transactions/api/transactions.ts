import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { api } from '@/services/api/client';
import { unwrap } from '@/services/api/errors';
import type { paths } from '@/services/api/schema';
import type { Schema, TransactionResponse } from '@/services/api/types';
import { useMutationThenRefresh } from '@/services/api/useMutationThenRefresh';

export type TransactionQuery = NonNullable<paths['/api/transactions']['get']['parameters']['query']>;

export function useTransactions(query: TransactionQuery) {
  return useQuery({
    queryKey: ['transactions', query],
    queryFn: async ({ signal }) => unwrap(await api.GET('/api/transactions', { params: { query }, signal })),
    placeholderData: keepPreviousData, // no flash of an empty list between pages
  });
}

export function useTransfer(id: string) {
  return useQuery({
    queryKey: ['transfers', id],
    queryFn: async ({ signal }) =>
      unwrap(await api.GET('/api/transfers/{id}', { params: { path: { id } }, signal })),
  });
}

/** Records an income or expense, or replaces the one with the given id. */
export function useSaveTransaction() {
  return useMutationThenRefresh(
    async ({ id, body }: { id?: string; body: Schema<'SaveTransactionRequest'> }) =>
      unwrap(
        id
          ? await api.PUT('/api/transactions/{id}', { params: { path: { id } }, body })
          : await api.POST('/api/transactions', { body }),
      ),
  );
}

export function useSaveTransfer() {
  return useMutationThenRefresh(async ({ id, body }: { id?: string; body: Schema<'SaveTransferRequest'> }) =>
    unwrap(
      id
        ? await api.PUT('/api/transfers/{id}', { params: { path: { id } }, body })
        : await api.POST('/api/transfers', { body }),
    ),
  );
}

/** Deletes a transaction; for one side of a transfer, the whole transfer. */
export function useDeleteTransaction() {
  return useMutationThenRefresh(
    async ({ id, transferId }: Pick<TransactionResponse, 'id' | 'transferId'>) => {
      unwrap(
        transferId
          ? await api.DELETE('/api/transfers/{id}', { params: { path: { id: transferId } } })
          : await api.DELETE('/api/transactions/{id}', { params: { path: { id } } }),
      );
    },
  );
}
