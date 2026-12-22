import { Search, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import type { AccountResponse, CategoryResponse } from '@/services/api/types';

import { hasFilters, sortOptions, type FilterName } from '../filters';

type TransactionFiltersProps = {
  params: URLSearchParams;
  accounts: AccountResponse[];
  categories: CategoryResponse[];
  onChange: (name: FilterName, value: string) => void;
  onClear: () => void;
};

const withArchived = ({ name, isArchived }: { name: string; isArchived: boolean }) =>
  isArchived ? `${name} (archived)` : name;

export function TransactionFilters({
  params,
  accounts,
  categories,
  onChange,
  onClear,
}: TransactionFiltersProps) {
  const [open, setOpen] = useState(false); // phones only; wide screens always show the filters
  const search = params.get('search') ?? '';
  const filtered = hasFilters(params);
  const field = (name: FilterName) => ({
    value: params.get(name) ?? '',
    onChange: (event: { target: { value: string } }) => onChange(name, event.target.value),
  });

  return (
    <div className="mb-6 grid gap-4">
      <div className="flex gap-2">
        <form
          role="search"
          className="flex flex-1 gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            onChange('search', String(new FormData(event.currentTarget).get('search')).trim());
          }}
        >
          {/* The key starts the input afresh when the URL changes, for example on Back or Clear. */}
          <Input
            key={search}
            type="search"
            name="search"
            aria-label="Search description and notes"
            placeholder="Search description and notes"
            maxLength={100}
            defaultValue={search}
          />
          <Button type="submit" variant="outline" size="icon" aria-label="Search" className="shrink-0">
            <Search aria-hidden />
          </Button>
        </form>
        <Button
          variant="outline"
          className="md:hidden"
          aria-expanded={open}
          onClick={() => setOpen((isOpen) => !isOpen)}
        >
          <SlidersHorizontal aria-hidden /> Filters
        </Button>
      </div>
      <div
        className={cn('grid-cols-2 gap-4 md:grid md:grid-cols-3 xl:grid-cols-6', open ? 'grid' : 'hidden')}
      >
        <FormField label="Type">
          <Select {...field('type')}>
            <option value="">All</option>
            <option value="Expense">Expenses</option>
            <option value="Income">Income</option>
            <option value="TransferOut">Transfers out</option>
            <option value="TransferIn">Transfers in</option>
          </Select>
        </FormField>
        <FormField label="Account">
          <Select {...field('account')}>
            <option value="">All</option>
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {withArchived(account)}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="Category">
          <Select {...field('category')}>
            <option value="">All</option>
            {(['Expense', 'Income'] as const).map((type) => (
              <optgroup key={type} label={type}>
                {categories
                  .filter((category) => category.type === type)
                  .map((category) => (
                    <option key={category.id} value={category.id}>
                      {withArchived(category)}
                    </option>
                  ))}
              </optgroup>
            ))}
          </Select>
        </FormField>
        <FormField label="From">
          <Input type="date" max={params.get('to') ?? undefined} {...field('from')} />
        </FormField>
        <FormField label="To">
          <Input type="date" min={params.get('from') ?? undefined} {...field('to')} />
        </FormField>
        <FormField label="Sort">
          <Select {...field('sort')} value={params.get('sort') ?? 'newest'}>
            {Object.entries(sortOptions).map(([value, { label }]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </FormField>
      </div>
      {filtered && (
        <Button variant="link" size="sm" className="justify-self-start px-0" onClick={onClear}>
          Clear filters
        </Button>
      )}
    </div>
  );
}
