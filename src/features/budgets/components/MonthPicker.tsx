import { ChevronLeft, ChevronRight } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { addMonths, currentMonth, formatMonth, monthKey, type Month } from '@/lib/dates';

type MonthPickerProps = { month: Month; onChange: (month: Month) => void };

export function MonthPicker({ month, onChange }: MonthPickerProps) {
  const today = currentMonth();
  return (
    <div className="mb-6 flex flex-wrap items-center gap-2">
      <Button
        variant="outline"
        size="icon"
        aria-label="Previous month"
        onClick={() => onChange(addMonths(month, -1))}
      >
        <ChevronLeft aria-hidden />
      </Button>
      <h2 className="min-w-40 text-center font-medium" aria-live="polite">
        {formatMonth(month)}
      </h2>
      <Button
        variant="outline"
        size="icon"
        aria-label="Next month"
        onClick={() => onChange(addMonths(month, 1))}
      >
        <ChevronRight aria-hidden />
      </Button>
      {monthKey(month) !== monthKey(today) && (
        <Button variant="link" onClick={() => onChange(today)}>
          This month
        </Button>
      )}
    </div>
  );
}
