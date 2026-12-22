import { LoaderCircle } from 'lucide-react';

export function FullPageLoader() {
  return (
    <div className="grid min-h-dvh place-items-center" role="status" aria-live="polite">
      <LoaderCircle className="text-primary size-8 animate-spin" aria-hidden />
      <span className="sr-only">Loading…</span>
    </div>
  );
}
