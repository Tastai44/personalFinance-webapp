import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

export function Alert({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      role="alert"
      className={cn(
        'border-destructive/30 bg-destructive/5 text-destructive rounded-md border px-4 py-3 text-sm',
        className,
      )}
      {...props}
    />
  );
}
