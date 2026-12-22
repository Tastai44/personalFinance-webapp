import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import type { CategoryResponse } from '@/services/api/types';

import { useDeleteCategory } from '../api/categories';

type DeleteCategoryDialogProps = { category: CategoryResponse; onClose: () => void };

export function DeleteCategoryDialog({ category, onClose }: DeleteCategoryDialogProps) {
  const remove = useDeleteCategory();
  return (
    <ConfirmDialog
      title={`Delete ${category.name}?`}
      description="This cannot be undone. A category in use cannot be deleted; archive it to hide it and keep its history."
      confirmLabel={remove.isPending ? 'Deleting…' : 'Delete'}
      pending={remove.isPending}
      error={remove.error}
      onConfirm={() => remove.mutate(category.id, { onSuccess: onClose })}
      onClose={onClose}
    />
  );
}
