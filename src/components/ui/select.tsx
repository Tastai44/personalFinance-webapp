import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

/** The browser's own select: accessible, and phones show their native picker. */
export function Select({ className, ...props }: ComponentProps<'select'>) {
  return (
    <select
      className={cn(
        'border-input bg-card focus-visible:ring-ring aria-invalid:border-destructive h-10 w-full rounded-md border px-3 text-base outline-none focus-visible:ring-2 disabled:opacity-50 sm:text-sm',
        className,
      )}
      {...props}
    />
  );
}
