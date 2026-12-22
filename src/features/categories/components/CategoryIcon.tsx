import { Tag } from 'lucide-react';

import { cn } from '@/lib/utils';
import type { CategoryResponse } from '@/services/api/types';

import { categoryIcons, DEFAULT_COLOR } from '../categoryIcons';

type CategoryIconProps = Pick<CategoryResponse, 'color' | 'icon'> & { className?: string };

/** The category's icon on a light tint of its colour. Decorative: always show the name beside it. */
export function CategoryIcon({ color, icon, className }: CategoryIconProps) {
  const Icon = categoryIcons[icon ?? '']?.icon ?? Tag; // the API accepts any icon name
  const shade = color ?? DEFAULT_COLOR;
  return (
    <span
      className={cn('grid size-9 shrink-0 place-items-center rounded-full', className)}
      style={{ color: shade, backgroundColor: `color-mix(in srgb, ${shade} 15%, transparent)` }}
    >
      <Icon className="size-4" aria-hidden />
    </span>
  );
}
