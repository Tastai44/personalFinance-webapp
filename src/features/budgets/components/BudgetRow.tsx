import type { BudgetResponse, CategoryResponse } from '@/services/api/types';

import { BudgetProgress } from './BudgetProgress';

type BudgetRowProps = { budget: BudgetResponse; category?: CategoryResponse; onOpen: () => void };

export function BudgetRow({ budget, category, onOpen }: BudgetRowProps) {
  return (
    <li>
      <button
        type="button"
        aria-haspopup="dialog"
        className="hover:bg-muted focus-visible:ring-ring flex w-full items-start gap-3 px-4 py-4 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-inset"
        onClick={onOpen}
      >
        <BudgetProgress budget={budget} category={category} />
      </button>
    </li>
  );
}
