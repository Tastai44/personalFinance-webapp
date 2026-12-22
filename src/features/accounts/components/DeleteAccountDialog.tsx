import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import type { AccountResponse } from '@/services/api/types';

import { useDeleteAccount } from '../api/accounts';

export function DeleteAccountDialog({ account, onClose }: { account: AccountResponse; onClose: () => void }) {
  const remove = useDeleteAccount();
  return (
    <ConfirmDialog
      title={`Delete ${account.name}?`}
      description="This cannot be undone. An account with transactions cannot be deleted; archive it to hide it and keep its history."
      confirmLabel={remove.isPending ? 'Deleting…' : 'Delete'}
      pending={remove.isPending}
      error={remove.error}
      onConfirm={() => remove.mutate(account.id, { onSuccess: onClose })}
      onClose={onClose}
    />
  );
}
