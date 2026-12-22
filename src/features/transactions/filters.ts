import type { TransactionQuery } from './api/transactions';

// Filters live in the URL, so Back, reload and bookmarks keep them.
export type FilterName = 'search' | 'type' | 'account' | 'category' | 'from' | 'to' | 'sort';

export const sortOptions = {
  newest: { label: 'Newest first', SortBy: 'Date', SortDir: 'Desc' },
  oldest: { label: 'Oldest first', SortBy: 'Date', SortDir: 'Asc' },
  largest: { label: 'Largest amount', SortBy: 'Amount', SortDir: 'Desc' },
  smallest: { label: 'Smallest amount', SortBy: 'Amount', SortDir: 'Asc' },
} as const;

/** The API query for a page URL. The API checks the values; a bad link shows its message. */
export function toQuery(params: URLSearchParams): TransactionQuery {
  const get = (name: FilterName) => params.get(name) || undefined;
  const sort = sortOptions[params.get('sort') as keyof typeof sortOptions] ?? sortOptions.newest;
  return {
    Search: get('search'),
    Type: get('type') as TransactionQuery['Type'],
    AccountId: get('account'),
    CategoryId: get('category'),
    From: get('from'),
    To: get('to'),
    SortBy: sort.SortBy,
    SortDir: sort.SortDir,
    Page: Math.max(1, Math.trunc(Number(params.get('page'))) || 1),
    PageSize: 20,
  };
}

/** Sorting only changes the order, so it does not count. */
export function hasFilters(params: URLSearchParams): boolean {
  return ['search', 'type', 'account', 'category', 'from', 'to'].some((name) => params.get(name));
}
