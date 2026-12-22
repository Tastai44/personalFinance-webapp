import { ArrowLeftRight, Plus, SearchX, Wallet } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';

import { EmptyState } from '@/components/feedback/EmptyState';
import { LoadError } from '@/components/feedback/LoadError';
import { Loading } from '@/components/feedback/Loading';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import { useAccounts } from '@/features/accounts/api/accounts';
import { useCategories } from '@/features/categories/api/categories';
import { cn } from '@/lib/utils';
import type { AccountResponse, CategoryResponse, TransactionResponse } from '@/services/api/types';

import { useTransactions } from '../api/transactions';
import { DeleteTransactionDialog } from '../components/DeleteTransactionDialog';
import { EditTransfer } from '../components/EditTransfer';
import { Pagination } from '../components/Pagination';
import { TransactionFilters } from '../components/TransactionFilters';
import { TransactionForm } from '../components/TransactionForm';
import { TransactionRow } from '../components/TransactionRow';
import { TransferForm } from '../components/TransferForm';
import { hasFilters, toQuery } from '../filters';

/** The forms and filters offer accounts and categories, so those load first. */
export function TransactionsPage() {
  const accounts = useAccounts();
  const categories = useCategories();

  if (accounts.data && categories.data) {
    return <Transactions accounts={accounts.data} categories={categories.data} />;
  }
  const failed = [accounts, categories].filter((query) => query.isError);
  return (
    <>
      <PageHeader title="Transactions" />
      {failed[0] ? (
        <LoadError error={failed[0].error} onRetry={() => failed.forEach((query) => void query.refetch())} />
      ) : (
        <Loading />
      )}
    </>
  );
}

type OpenDialog =
  { kind: 'add' | 'transfer' } | { kind: 'edit' | 'delete'; transaction: TransactionResponse };

type TransactionsProps = { accounts: AccountResponse[]; categories: CategoryResponse[] };

function Transactions({ accounts, categories }: TransactionsProps) {
  const [params, setParams] = useSearchParams();
  const query = toQuery(params);
  const transactions = useTransactions(query);
  const [dialog, setDialog] = useState<OpenDialog | null>(null);

  const page = Number(query.Page);
  const { data, isPlaceholderData } = transactions;
  const totalCount = Number(data?.totalCount ?? 0);
  const pageSize = Number(data?.pageSize ?? query.PageSize);

  const goToPage = (target: number, options?: { replace: boolean }) =>
    setParams((current) => {
      const next = new URLSearchParams(current);
      next.set('page', String(target));
      return next;
    }, options);

  // After deleting the only row of the last page, or with an old link: go to the page that is now last.
  const lastPage = Math.max(1, Math.ceil(totalCount / pageSize));
  const pastTheEnd = data !== undefined && !isPlaceholderData && page > lastPage;
  useEffect(() => {
    if (pastTheEnd) goToPage(lastPage, { replace: true });
  });

  const closeDialog = () => setDialog(null);
  const canAdd = accounts.some((account) => !account.isArchived);

  function renderList(items: TransactionResponse[]) {
    if (pastTheEnd) return <Loading />;
    if (items.length === 0) {
      return hasFilters(params) ? (
        <EmptyState
          icon={SearchX}
          title="No matching transactions"
          description="Try fewer filters or another search."
        />
      ) : (
        <EmptyState
          icon={ArrowLeftRight}
          title="No transactions yet"
          description="Record what you spend and earn, and your balances follow."
        />
      );
    }
    return (
      <>
        <Card className={cn('overflow-hidden', isPlaceholderData && 'opacity-60')}>
          <ul className="divide-y" aria-label="Transactions">
            {items.map((transaction) => (
              <TransactionRow
                key={transaction.id}
                transaction={transaction}
                category={categories.find((category) => category.id === transaction.categoryId)}
                onOpen={() => setDialog({ kind: 'edit', transaction })}
              />
            ))}
          </ul>
        </Card>
        <Pagination
          page={Number(data?.page ?? page)}
          pageSize={pageSize}
          totalCount={totalCount}
          onChange={goToPage}
        />
      </>
    );
  }

  if (accounts.length === 0) {
    return (
      <>
        <PageHeader title="Transactions" />
        <EmptyState
          icon={Wallet}
          title="Add an account first"
          description="Every transaction belongs to an account, such as your bank account or cash."
          action={
            <Button asChild>
              <Link to="/accounts">Go to accounts</Link>
            </Button>
          }
        />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Transactions"
        actions={
          canAdd && (
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => setDialog({ kind: 'transfer' })}>
                <ArrowLeftRight aria-hidden /> Transfer
              </Button>
              <Button onClick={() => setDialog({ kind: 'add' })}>
                <Plus aria-hidden /> Add transaction
              </Button>
            </div>
          )
        }
      />
      <TransactionFilters
        params={params}
        accounts={accounts}
        categories={categories}
        onChange={(name, value) =>
          setParams(
            (current) => {
              const next = new URLSearchParams(current);
              if (value) next.set(name, value);
              else next.delete(name);
              next.delete('page'); // page 3 of the old list means nothing in the new one
              return next;
            },
            { preventScrollReset: true },
          )
        }
        onClear={() => setParams({}, { preventScrollReset: true })}
      />

      {data ? (
        renderList(data.items)
      ) : transactions.isError ? (
        <LoadError error={transactions.error} onRetry={() => void transactions.refetch()} />
      ) : (
        <Loading />
      )}

      {dialog?.kind === 'add' && (
        <Dialog title="Add transaction" onClose={closeDialog}>
          <TransactionForm accounts={accounts} categories={categories} onClose={closeDialog} />
        </Dialog>
      )}
      {dialog?.kind === 'transfer' && (
        <Dialog title="Transfer between accounts" onClose={closeDialog}>
          <TransferForm accounts={accounts} onClose={closeDialog} />
        </Dialog>
      )}
      {dialog?.kind === 'edit' && (
        <Dialog
          title={dialog.transaction.transferId ? 'Edit transfer' : 'Edit transaction'}
          onClose={closeDialog}
        >
          {dialog.transaction.transferId ? (
            <EditTransfer
              transferId={dialog.transaction.transferId}
              accounts={accounts}
              onClose={closeDialog}
              onDelete={() => setDialog({ ...dialog, kind: 'delete' })}
            />
          ) : (
            <TransactionForm
              transaction={dialog.transaction}
              accounts={accounts}
              categories={categories}
              onClose={closeDialog}
              onDelete={() => setDialog({ ...dialog, kind: 'delete' })}
            />
          )}
        </Dialog>
      )}
      {dialog?.kind === 'delete' && (
        <DeleteTransactionDialog transaction={dialog.transaction} onClose={closeDialog} />
      )}
    </>
  );
}
