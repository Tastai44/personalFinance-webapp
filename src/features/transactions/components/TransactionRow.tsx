import type { CategoryResponse, TransactionResponse } from '@/services/api/types';

import { TransactionSummary } from './TransactionSummary';

type TransactionRowProps = {
  transaction: TransactionResponse;
  category?: CategoryResponse;
  onOpen: () => void;
};

export function TransactionRow({ transaction, category, onOpen }: TransactionRowProps) {
  return (
    <li>
      <button
        type="button"
        aria-haspopup="dialog"
        className="hover:bg-muted focus-visible:ring-ring flex w-full items-center gap-3 px-4 py-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset"
        onClick={onOpen}
      >
        <TransactionSummary transaction={transaction} category={category} />
      </button>
    </li>
  );
}
