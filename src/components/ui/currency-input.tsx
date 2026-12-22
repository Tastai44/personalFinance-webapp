import { useId, type ComponentProps } from 'react';

import { COMMON_CURRENCIES } from '@/lib/currency';
import { cn } from '@/lib/utils';

import { Input } from './input';

/** A currency code with suggestions; any three-letter code can be typed. */
export function CurrencyInput({ className, ...props }: ComponentProps<'input'>) {
  const listId = useId();
  return (
    <>
      <Input
        list={listId}
        maxLength={3}
        autoComplete="off"
        className={cn('uppercase', className)}
        {...props}
      />
      <datalist id={listId}>
        {COMMON_CURRENCIES.map((code) => (
          <option key={code} value={code} />
        ))}
      </datalist>
    </>
  );
}
