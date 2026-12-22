import { Button } from '@/components/ui/button';

type PaginationProps = {
  page: number;
  pageSize: number;
  totalCount: number;
  onChange: (page: number) => void;
};

export function Pagination({ page, pageSize, totalCount, onChange }: PaginationProps) {
  const last = Math.min(page * pageSize, totalCount);
  return (
    <nav aria-label="Pages" className="mt-4 flex items-center justify-between gap-3">
      <p className="text-muted-foreground text-sm" aria-live="polite">
        {(page - 1) * pageSize + 1}–{last} of {totalCount}
      </p>
      {totalCount > pageSize && (
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={page === 1} onClick={() => onChange(page - 1)}>
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={last === totalCount}
            onClick={() => onChange(page + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </nav>
  );
}
