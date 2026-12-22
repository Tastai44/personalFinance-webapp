import { CircleAlert, CircleCheck, TriangleAlert, type LucideIcon } from 'lucide-react';

import { CategoryIcon } from '@/features/categories/components/CategoryIcon';
import { formatMoney } from '@/lib/currency';
import type { BudgetResponse, CategoryResponse, Schema } from '@/services/api/types';

type BudgetRowProps = {
  budget: BudgetResponse;
  /** For its icon and colour. */
  category?: CategoryResponse;
  onOpen: () => void;
};

const statuses: Record<Schema<'BudgetStatus'>, { label: string; icon: LucideIcon; color: string }> = {
  OnTrack: { label: 'On track', icon: CircleCheck, color: 'var(--primary)' },
  Warning: { label: 'Close to the limit', icon: TriangleAlert, color: 'var(--warning)' },
  Exceeded: { label: 'Over budget', icon: CircleAlert, color: 'var(--destructive)' },
};

export function BudgetRow({ budget, category, onOpen }: BudgetRowProps) {
  const { currency } = budget;
  const { label, icon: StatusIcon, color } = statuses[budget.status];
  const percent = Number(budget.utilisationPercent);
  const remaining = Number(budget.remaining);
  return (
    <li>
      <button
        type="button"
        aria-haspopup="dialog"
        className="hover:bg-muted focus-visible:ring-ring flex w-full items-start gap-3 px-4 py-4 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-inset"
        onClick={onOpen}
      >
        <CategoryIcon color={category?.color ?? null} icon={category?.icon ?? null} />
        <span className="grid min-w-0 flex-1 gap-2">
          <span className="flex justify-between gap-3 font-medium">
            <span className="min-w-0 break-words">{budget.categoryName}</span>{' '}
            <span className="tabular-nums">{Math.round(percent)}%</span>
          </span>
          {/* The numbers around it say the same, so screen readers skip the bar. */}
          <span
            aria-hidden
            className="block h-2 overflow-hidden rounded-full"
            style={{ backgroundColor: `color-mix(in srgb, ${color} 20%, transparent)` }}
          >
            <span
              className="block h-full rounded-full"
              style={{ width: `${Math.min(percent, 100)}%`, backgroundColor: color }}
            />
          </span>
          <span className="text-muted-foreground flex flex-wrap justify-between gap-x-3 gap-y-1 text-xs">
            <span className="tabular-nums">
              {formatMoney(budget.spent, currency)} of {formatMoney(budget.amount, currency)}
            </span>{' '}
            <span className="flex items-center gap-1 tabular-nums">
              <StatusIcon className="size-3.5" style={{ color }} aria-hidden />
              {label} · {formatMoney(Math.abs(remaining), currency)} {remaining < 0 ? 'over' : 'left'}
            </span>
          </span>
        </span>
      </button>
    </li>
  );
}
