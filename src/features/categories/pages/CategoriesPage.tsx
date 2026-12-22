import { Plus } from 'lucide-react';
import { useState } from 'react';

import { LoadError } from '@/components/feedback/LoadError';
import { Loading } from '@/components/feedback/Loading';
import { PageHeader } from '@/components/layout/PageHeader';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ShowArchived } from '@/components/ui/show-archived';
import { errorMessage } from '@/services/api/errors';
import type { CategoryResponse } from '@/services/api/types';

import { useCategories, useSetCategoryArchived } from '../api/categories';
import { CategoryFormDialog } from '../components/CategoryFormDialog';
import { CategoryRow } from '../components/CategoryRow';
import { DeleteCategoryDialog } from '../components/DeleteCategoryDialog';

type OpenDialog = { kind: 'add' } | { kind: 'edit' | 'delete'; category: CategoryResponse };

const sections = [
  { type: 'Expense', title: 'Expenses' },
  { type: 'Income', title: 'Income' },
] as const;

export function CategoriesPage() {
  const categories = useCategories();
  const setArchived = useSetCategoryArchived();
  const [showArchived, setShowArchived] = useState(false);
  const [dialog, setDialog] = useState<OpenDialog | null>(null);

  const closeDialog = () => setDialog(null);

  function renderLists(all: CategoryResponse[]) {
    const visible = all.filter((category) => showArchived || !category.isArchived);
    return (
      <>
        <ShowArchived
          count={all.filter((category) => category.isArchived).length}
          checked={showArchived}
          onChange={setShowArchived}
        />
        <div className="grid items-start gap-6 lg:grid-cols-2">
          {sections.map(({ type, title }) => {
            const items = visible.filter((category) => category.type === type);
            return (
              <section key={type} aria-labelledby={`${type}-heading`}>
                <h2 id={`${type}-heading`} className="mb-3 font-medium">
                  {title}
                </h2>
                <Card className="overflow-hidden">
                  {items.length === 0 ? (
                    <p className="text-muted-foreground p-4 text-sm">No categories here.</p>
                  ) : (
                    <ul className="divide-y">
                      {items.map((category) => (
                        <CategoryRow
                          key={category.id}
                          category={category}
                          busy={setArchived.isPending}
                          onEdit={() => setDialog({ kind: 'edit', category })}
                          onToggleArchived={() =>
                            setArchived.mutate({ id: category.id, archived: !category.isArchived })
                          }
                          onDelete={() => setDialog({ kind: 'delete', category })}
                        />
                      ))}
                    </ul>
                  )}
                </Card>
              </section>
            );
          })}
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Categories"
        actions={
          categories.data && (
            <Button onClick={() => setDialog({ kind: 'add' })}>
              <Plus aria-hidden /> Add category
            </Button>
          )
        }
      />
      {setArchived.error && <Alert className="mb-4">{errorMessage(setArchived.error)}</Alert>}

      {categories.data ? (
        renderLists(categories.data)
      ) : categories.isError ? (
        <LoadError error={categories.error} onRetry={() => void categories.refetch()} />
      ) : (
        <Loading />
      )}

      {(dialog?.kind === 'add' || dialog?.kind === 'edit') && (
        <CategoryFormDialog
          category={dialog.kind === 'edit' ? dialog.category : undefined}
          onClose={closeDialog}
        />
      )}
      {dialog?.kind === 'delete' && <DeleteCategoryDialog category={dialog.category} onClose={closeDialog} />}
    </>
  );
}
