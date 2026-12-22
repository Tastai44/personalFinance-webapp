import { useQuery } from '@tanstack/react-query';

import { api } from '@/services/api/client';
import { unwrap } from '@/services/api/errors';
import type { Schema } from '@/services/api/types';
import { useMutationThenRefresh } from '@/services/api/useMutationThenRefresh';

export const categoriesKey = ['categories'] as const;

/** All categories by name, both types and archived ones included; pages filter. */
export function useCategories() {
  return useQuery({
    queryKey: categoriesKey,
    queryFn: async ({ signal }) =>
      unwrap(await api.GET('/api/categories', { params: { query: { includeArchived: true } }, signal })),
  });
}

export function useCreateCategory() {
  return useMutationThenRefresh(categoriesKey, async (body: Schema<'CreateCategoryRequest'>) =>
    unwrap(await api.POST('/api/categories', { body })),
  );
}

export function useUpdateCategory() {
  return useMutationThenRefresh(
    categoriesKey,
    async ({ id, body }: { id: string; body: Schema<'UpdateCategoryRequest'> }) =>
      unwrap(await api.PUT('/api/categories/{id}', { params: { path: { id } }, body })),
  );
}

export function useSetCategoryArchived() {
  return useMutationThenRefresh(
    categoriesKey,
    async ({ id, archived }: { id: string; archived: boolean }) => {
      const options = { params: { path: { id } } };
      unwrap(
        archived
          ? await api.POST('/api/categories/{id}/archive', options)
          : await api.POST('/api/categories/{id}/unarchive', options),
      );
    },
  );
}

export function useDeleteCategory() {
  return useMutationThenRefresh(categoriesKey, async (id: string) => {
    unwrap(await api.DELETE('/api/categories/{id}', { params: { path: { id } } }));
  });
}
