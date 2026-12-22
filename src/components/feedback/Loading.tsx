import { LoaderCircle } from 'lucide-react';

/** While a page's content loads; the layout around it stays in place. */
export function Loading() {
  return (
    <div className="grid place-items-center p-10" role="status">
      <LoaderCircle className="text-primary size-6 animate-spin" aria-hidden />
      <span className="sr-only">Loading…</span>
    </div>
  );
}
