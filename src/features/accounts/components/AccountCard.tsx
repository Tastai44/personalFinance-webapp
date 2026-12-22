import { Archive, ArchiveRestore, Pencil, Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { formatMoney } from '@/lib/currency';
import { cn } from '@/lib/utils';
import type { AccountResponse } from '@/services/api/types';

import { accountTypes } from '../accountTypes';

type AccountCardProps = {
  account: AccountResponse;
  /** While an archive or restore is being saved. */
  busy: boolean;
  onEdit: () => void;
  onToggleArchived: () => void;
  onDelete: () => void;
};

export function AccountCard({ account, busy, onEdit, onToggleArchived, onDelete }: AccountCardProps) {
  const { label, icon: Icon } = accountTypes[account.type];
  const { name, isArchived } = account;
  return (
    <Card className={cn('flex flex-col', isArchived && 'bg-muted shadow-none')}>
      <div className="flex-1 p-5">
        <div className="flex items-start gap-3">
          <Icon className="text-muted-foreground mt-0.5 size-5 shrink-0" aria-hidden />
          <div className="min-w-0">
            <h2 className="font-medium break-words">{name}</h2>
            <p className="text-muted-foreground text-sm">
              {label}
              {isArchived && ' · Archived'}
            </p>
          </div>
        </div>
        <p
          className={cn(
            'mt-4 text-xl font-semibold break-words tabular-nums',
            Number(account.currentBalance) < 0 && 'text-destructive',
          )}
        >
          {formatMoney(account.currentBalance, account.currency)}
        </p>
        {account.description && (
          <p className="text-muted-foreground mt-2 text-sm break-words">{account.description}</p>
        )}
      </div>
      <div className="flex flex-wrap gap-1 border-t p-2">
        <Button variant="ghost" size="sm" aria-label={`Edit ${name}`} onClick={onEdit}>
          <Pencil aria-hidden /> Edit
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={busy}
          aria-label={`${isArchived ? 'Restore' : 'Archive'} ${name}`}
          onClick={onToggleArchived}
        >
          {isArchived ? <ArchiveRestore aria-hidden /> : <Archive aria-hidden />}
          {isArchived ? 'Restore' : 'Archive'}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="text-destructive ml-auto"
          aria-label={`Delete ${name}`}
          onClick={onDelete}
        >
          <Trash2 aria-hidden /> Delete
        </Button>
      </div>
    </Card>
  );
}
