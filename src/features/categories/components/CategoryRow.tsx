import { Archive, ArchiveRestore, Pencil, Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { CategoryResponse } from '@/services/api/types';

import { CategoryIcon } from './CategoryIcon';

type CategoryRowProps = {
  category: CategoryResponse;
  /** While an archive or restore is being saved. */
  busy: boolean;
  onEdit: () => void;
  onToggleArchived: () => void;
  onDelete: () => void;
};

export function CategoryRow({ category, busy, onEdit, onToggleArchived, onDelete }: CategoryRowProps) {
  const { name, isArchived } = category;
  const archiveLabel = `${isArchived ? 'Restore' : 'Archive'} ${name}`;
  return (
    <li className={cn('flex items-center gap-3 py-2 pr-2 pl-4', isArchived && 'bg-muted')}>
      <CategoryIcon color={category.color} icon={category.icon} />
      <div className="min-w-0 flex-1 text-sm">
        <p className="font-medium break-words">{name}</p>
        {isArchived && <p className="text-muted-foreground text-xs">Archived</p>}
      </div>
      <div className="flex shrink-0">
        <Button variant="ghost" size="icon" aria-label={`Edit ${name}`} title="Edit" onClick={onEdit}>
          <Pencil aria-hidden />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          disabled={busy}
          aria-label={archiveLabel}
          title={isArchived ? 'Restore' : 'Archive'}
          onClick={onToggleArchived}
        >
          {isArchived ? <ArchiveRestore aria-hidden /> : <Archive aria-hidden />}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="text-destructive"
          aria-label={`Delete ${name}`}
          title="Delete"
          onClick={onDelete}
        >
          <Trash2 aria-hidden />
        </Button>
      </div>
    </li>
  );
}
