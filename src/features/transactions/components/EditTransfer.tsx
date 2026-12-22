import { LoadError } from '@/components/feedback/LoadError';
import { Loading } from '@/components/feedback/Loading';
import type { AccountResponse } from '@/services/api/types';

import { useTransfer } from '../api/transactions';
import { TransferForm } from './TransferForm';

type EditTransferProps = {
  transferId: string;
  accounts: AccountResponse[];
  onClose: () => void;
  onDelete: () => void;
};

/** The list knows only one side of a transfer, so load both before showing the form. */
export function EditTransfer({ transferId, ...formProps }: EditTransferProps) {
  const transfer = useTransfer(transferId);
  if (transfer.data) return <TransferForm transfer={transfer.data} {...formProps} />;
  if (transfer.isError) return <LoadError error={transfer.error} onRetry={() => void transfer.refetch()} />;
  return <Loading />;
}
