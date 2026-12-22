import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { formatMoney } from '@/lib/currency';
import { formatDate } from '@/lib/dates';
import type { TransactionResponse } from '@/services/api/types';

import { useDeleteTransaction } from '../api/transactions';

type DeleteTransactionDialogProps = { transaction: TransactionResponse; onClose: () => void };

export function DeleteTransactionDialog({ transaction, onClose }: DeleteTransactionDialogProps) {
  const remove = useDeleteTransaction();
  const { transferId, amount, currency, transactionDate } = transaction;
  const what = `${formatMoney(amount, currency)} on ${formatDate(transactionDate)}`;
  return (
    <ConfirmDialog
      title={transferId ? 'Delete transfer?' : 'Delete transaction?'}
      description={
        transferId
          ? `${what}. It is removed from both accounts, and this cannot be undone.`
          : `${what}. This cannot be undone.`
      }
      confirmLabel={remove.isPending ? 'Deleting…' : 'Delete'}
      pending={remove.isPending}
      error={remove.error}
      onConfirm={() => remove.mutate(transaction, { onSuccess: onClose })}
      onClose={onClose}
    />
  );
}
