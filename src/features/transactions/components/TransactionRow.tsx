import { ArrowLeftRight } from 'lucide-react';

import { CategoryIcon } from '@/features/categories/components/CategoryIcon';
import { formatMoney } from '@/lib/currency';
import { formatDate } from '@/lib/dates';
import { cn } from '@/lib/utils';
import type { CategoryResponse, TransactionResponse } from '@/services/api/types';

type TransactionRowProps = {
  transaction: TransactionResponse;
  /** For its icon and colour; absent for transfers. */
  category?: CategoryResponse;
  onOpen: () => void;
};

export function TransactionRow({ transaction, category, onOpen }: TransactionRowProps) {
  const { type, amount, currency, description, transferId } = transaction;
  const incoming = type === 'Income' || type === 'TransferIn';
  const kind = transferId ? (incoming ? 'Transfer in' : 'Transfer out') : (transaction.categoryName ?? type);
  const details = [description && kind, transaction.accountName, formatDate(transaction.transactionDate)];
  return (
    <li>
      <button
        type="button"
        aria-haspopup="dialog"
        className="hover:bg-muted focus-visible:ring-ring flex w-full items-center gap-3 px-4 py-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset"
        onClick={onOpen}
      >
        {transferId ? (
          <span className="bg-muted text-muted-foreground grid size-9 shrink-0 place-items-center rounded-full">
            <ArrowLeftRight className="size-4" aria-hidden />
          </span>
        ) : (
          <CategoryIcon color={category?.color ?? null} icon={category?.icon ?? null} />
        )}
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium break-words">{description || kind}</span>
          <span className="text-muted-foreground block text-xs break-words">
            {details.filter(Boolean).join(' · ')}
          </span>
        </span>
        <span
          className={cn(
            'shrink-0 text-sm font-medium tabular-nums',
            type === 'Income' && 'text-primary',
            transferId && 'text-muted-foreground',
          )}
        >
          {incoming ? `+${formatMoney(amount, currency)}` : formatMoney(-Number(amount), currency)}
        </span>
      </button>
    </li>
  );
}
