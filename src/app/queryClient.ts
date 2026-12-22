import { QueryClient } from '@tanstack/react-query';

import { ApiError } from '@/services/api/errors';

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        // Retrying a 4xx (not found, forbidden, invalid) gives the same answer; only retry server/network trouble.
        retry: (failureCount, error) =>
          failureCount < 2 && !(error instanceof ApiError && error.status < 500),
      },
    },
  });
}
