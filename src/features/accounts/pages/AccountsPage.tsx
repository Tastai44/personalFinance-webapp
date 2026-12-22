import { Plus, Wallet } from 'lucide-react';
import { useState } from 'react';

import { EmptyState } from '@/components/feedback/EmptyState';
import { LoadError } from '@/components/feedback/LoadError';
import { Loading } from '@/components/feedback/Loading';
import { PageHeader } from '@/components/layout/PageHeader';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/AuthContext';
import { errorMessage } from '@/services/api/errors';
import type { AccountResponse } from '@/services/api/types';

import { useAccounts, useSetAccountArchived } from '../api/accounts';
import { AccountCard } from '../components/AccountCard';
import { AccountFormDialog } from '../components/AccountFormDialog';
import { DeleteAccountDialog } from '../components/DeleteAccountDialog';

type OpenDialog = { kind: 'add' } | { kind: 'edit' | 'delete'; account: AccountResponse };

export function AccountsPage() {
  const { user } = useAuth();
  const accounts = useAccounts();
  const setArchived = useSetAccountArchived();
  const [showArchived, setShowArchived] = useState(false);
  const [dialog, setDialog] = useState<OpenDialog | null>(null);

  const closeDialog = () => setDialog(null);
  const addButton = (
    <Button onClick={() => setDialog({ kind: 'add' })}>
      <Plus aria-hidden /> Add account
    </Button>
  );

  function renderList(all: AccountResponse[]) {
    if (all.length === 0) {
      return (
        <EmptyState
          icon={Wallet}
          title="No accounts yet"
          description="Add the places you keep money: a bank account, a credit card, cash."
          action={addButton}
        />
      );
    }
    const archivedCount = all.filter((account) => account.isArchived).length;
    const visible = all.filter((account) => showArchived || !account.isArchived);
    return (
      <>
        {archivedCount > 0 && (
          <label className="mb-4 flex w-fit items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="accent-primary size-4"
              checked={showArchived}
              onChange={(event) => setShowArchived(event.target.checked)}
            />
            Show archived ({archivedCount})
          </label>
        )}
        {visible.length === 0 && (
          <p className="text-muted-foreground text-sm">All your accounts are archived.</p>
        )}
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((account) => (
            <li key={account.id} className="grid">
              <AccountCard
                account={account}
                busy={setArchived.isPending}
                onEdit={() => setDialog({ kind: 'edit', account })}
                onToggleArchived={() => setArchived.mutate({ id: account.id, archived: !account.isArchived })}
                onDelete={() => setDialog({ kind: 'delete', account })}
              />
            </li>
          ))}
        </ul>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Accounts" actions={accounts.data?.length ? addButton : undefined} />
      {setArchived.error && <Alert className="mb-4">{errorMessage(setArchived.error)}</Alert>}

      {accounts.data ? (
        renderList(accounts.data)
      ) : accounts.isError ? (
        <LoadError error={accounts.error} onRetry={() => void accounts.refetch()} />
      ) : (
        <Loading />
      )}

      {(dialog?.kind === 'add' || dialog?.kind === 'edit') && (
        <AccountFormDialog
          account={dialog.kind === 'edit' ? dialog.account : undefined}
          defaultCurrency={user?.baseCurrency ?? ''}
          onClose={closeDialog}
        />
      )}
      {dialog?.kind === 'delete' && <DeleteAccountDialog account={dialog.account} onClose={closeDialog} />}
    </>
  );
}
