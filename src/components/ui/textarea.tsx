import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return (
    <textarea
      className={cn(
        'border-input bg-card placeholder:text-muted-foreground focus-visible:ring-ring aria-invalid:border-destructive min-h-20 w-full rounded-md border px-3 py-2 text-base outline-none focus-visible:ring-2 disabled:opacity-50 sm:text-sm',
        className,
      )}
      {...props}
    />
  );
}
