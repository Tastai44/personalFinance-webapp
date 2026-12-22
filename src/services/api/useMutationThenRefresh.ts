import { useMutation, useQueryClient } from '@tanstack/react-query';

/**
 * A mutation that finishes once the page shows its result. It refreshes everything, because data is
 * linked: a transaction changes account balances, and renaming an account changes the transaction list.
 * Only queries on screen are fetched again now; the rest when they are next needed.
 */
export function useMutationThenRefresh<Input, Output>(mutationFn: (input: Input) => Promise<Output>) {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn, onSuccess: () => queryClient.invalidateQueries() });
}
