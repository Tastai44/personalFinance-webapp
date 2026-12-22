import { useMutation, useQueryClient, type QueryKey } from '@tanstack/react-query';

/** A mutation that finishes once the queries under the key show its result. */
export function useMutationThenRefresh<Input, Output>(
  queryKey: QueryKey,
  mutationFn: (input: Input) => Promise<Output>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });
}
