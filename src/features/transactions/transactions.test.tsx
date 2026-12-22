import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';

import { today } from '@/lib/dates';
import type { AccountResponse, CategoryResponse, TransactionResponse } from '@/services/api/types';
import { renderApp } from '@/test/renderApp';
import { problem, server, session } from '@/test/server';

const account = (id: string, name: string, currency = 'AUD', isArchived = false): AccountResponse => ({
  id,
  name,
  currency,
  isArchived,
  type: 'Everyday',
  openingBalance: 0,
  currentBalance: 0,
  description: null,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
});

const category = (
  id: string,
  name: string,
  type: 'Income' | 'Expense',
  isArchived = false,
): CategoryResponse => ({
  id,
  name,
  type,
  isArchived,
  color: '#EF6C00',
  icon: 'cart',
  isDefault: true,
});

const transaction = (values: Partial<TransactionResponse> & { id: string }): TransactionResponse => ({
  type: 'Expense',
  accountId: 'daily',
  accountName: 'Daily',
  categoryId: 'food',
  categoryName: 'Groceries',
  amount: 12.5,
  currency: 'AUD',
  transactionDate: '2026-03-05',
  description: null,
  notes: null,
  transferId: null,
  createdAt: '2026-03-05T00:00:00Z',
  updatedAt: '2026-03-05T00:00:00Z',
  ...values,
});

const transfer = {
  transferId: 'tr1',
  categoryId: null,
  categoryName: null,
  amount: 200,
  description: 'Put aside',
};

let accounts: AccountResponse[];
let stored: TransactionResponse[];
let lastQuery: URLSearchParams;
let sent: { method: string; path: string; body?: unknown } | undefined;

beforeEach(() => {
  sent = undefined;
  accounts = [
    account('daily', 'Daily'),
    account('savings', 'Savings'),
    account('baht', 'Bangkok', 'THB'),
    account('old', 'Old bank', 'AUD', true),
  ];
  stored = [
    transaction({ id: 't1', description: 'Weekly shop', notes: 'with vouchers' }),
    transaction({ id: 't2', type: 'Income', categoryId: 'pay', categoryName: 'Salary', amount: 3000 }),
    transaction({ id: 't3', type: 'TransferOut', ...transfer }),
    transaction({ id: 't4', type: 'TransferIn', accountId: 'savings', accountName: 'Savings', ...transfer }),
  ];
  const record = async (request: Request) => {
    const text = await request.text();
    sent = {
      method: request.method,
      path: new URL(request.url).pathname,
      ...(text && { body: JSON.parse(text) }),
    };
  };
  server.use(
    http.post('*/api/auth/refresh', () => HttpResponse.json(session())),
    http.get('*/api/accounts', () => HttpResponse.json(accounts)),
    http.get('*/api/categories', () =>
      HttpResponse.json([
        category('food', 'Groceries', 'Expense'),
        category('rent', 'Rent', 'Expense'),
        category('gone', 'Old habit', 'Expense', true),
        category('pay', 'Salary', 'Income'),
      ]),
    ),
    http.get('*/api/transactions', ({ request }) => {
      lastQuery = new URL(request.url).searchParams;
      const page = Number(lastQuery.get('Page'));
      const pageSize = Number(lastQuery.get('PageSize'));
      return HttpResponse.json({
        items: stored.slice((page - 1) * pageSize, page * pageSize),
        page,
        pageSize,
        totalCount: stored.length,
      });
    }),
    http.get('*/api/transfers/tr1', () =>
      HttpResponse.json({
        id: 'tr1',
        fromAccountId: 'daily',
        toAccountId: 'savings',
        amount: 200,
        currency: 'AUD',
        transactionDate: '2026-03-05',
        description: 'Put aside',
        notes: null,
        createdAt: '2026-03-05T00:00:00Z',
        updatedAt: '2026-03-05T00:00:00Z',
      }),
    ),
    http.post('*/api/transactions', async ({ request }) => {
      await record(request);
      const created = transaction({ id: 't5', description: 'Just added' });
      stored = [created, ...stored];
      return HttpResponse.json(created, { status: 201 });
    }),
    http.put('*/api/transactions/:id', async ({ request, params }) => {
      await record(request);
      return HttpResponse.json(stored.find((t) => t.id === params.id));
    }),
    http.delete('*/api/transactions/:id', async ({ request, params }) => {
      await record(request);
      stored = stored.filter((t) => t.id !== params.id);
      return new HttpResponse(null, { status: 204 });
    }),
    http.post('*/api/transfers', async ({ request }) => {
      await record(request);
      return HttpResponse.json({}, { status: 201 });
    }),
    http.put('*/api/transfers/:id', async ({ request }) => {
      await record(request);
      return HttpResponse.json({});
    }),
    http.delete('*/api/transfers/:id', async ({ request, params }) => {
      await record(request);
      stored = stored.filter((t) => t.transferId !== params.id);
      return new HttpResponse(null, { status: 204 });
    }),
  );
});

const options = (label: string) =>
  within(screen.getByRole('dialog').querySelector('form')!).getByLabelText(label).querySelectorAll('option');
const optionNames = (label: string) => [...options(label)].map((option) => option.textContent);
const inDialog = () => within(screen.getByRole('dialog'));

describe('transaction list', () => {
  it('shows direction, category, account and date', async () => {
    renderApp('/transactions');

    const rows = within(await screen.findByRole('list', { name: 'Transactions' })).getAllByRole('button');
    expect(rows.map((row) => row.textContent!.replace(/\u00a0/g, ' '))).toEqual([
      'Weekly shopGroceries · Daily · 5 Mar 2026-AUD 12.50',
      'SalaryDaily · 5 Mar 2026+AUD 3,000.00',
      'Put asideTransfer out · Daily · 5 Mar 2026-AUD 200.00',
      'Put asideTransfer in · Savings · 5 Mar 2026+AUD 200.00',
    ]);
  });

  it('sends the filters in the URL to the API', async () => {
    renderApp(
      '/transactions?type=Expense&account=daily&category=food&from=2026-01-01&to=2026-03-31&search=shop&sort=largest&page=1',
    );

    await screen.findByRole('list', { name: 'Transactions' });
    expect(Object.fromEntries(lastQuery)).toEqual({
      Type: 'Expense',
      AccountId: 'daily',
      CategoryId: 'food',
      From: '2026-01-01',
      To: '2026-03-31',
      Search: 'shop',
      SortBy: 'Amount',
      SortDir: 'Desc',
      Page: '1',
      PageSize: '20',
    });
    expect(screen.getByLabelText('Account')).toHaveValue('daily');
  });

  it('filters, searches and clears, starting again from page 1', async () => {
    stored = Array.from({ length: 45 }, (_, i) => transaction({ id: `t${i}` }));
    const { user, router } = renderApp('/transactions?page=2');

    await user.selectOptions(await screen.findByLabelText('Account'), 'Old bank (archived)');
    expect(router.state.location.search).toBe('?account=old');
    await user.type(screen.getByRole('searchbox'), ' coffee {Enter}');
    expect(router.state.location.search).toBe('?account=old&search=coffee');
    await waitFor(() => expect(lastQuery.get('Search')).toBe('coffee'));

    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(router.state.location.search).toBe('');
    expect(screen.getByRole('searchbox')).toHaveValue('');
  });

  it('moves between pages', async () => {
    stored = Array.from({ length: 45 }, (_, i) => transaction({ id: `t${i}` }));
    const { user } = renderApp('/transactions');

    expect(await screen.findByText('1–20 of 45')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await screen.findByText('21–40 of 45');
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await screen.findByText('41–45 of 45');
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
  });

  it('goes to the last page when the page in the URL no longer exists', async () => {
    stored = Array.from({ length: 21 }, (_, i) => transaction({ id: `t${i}` }));
    const { router } = renderApp('/transactions?page=9');

    expect(await screen.findByText('21–21 of 21')).toBeInTheDocument();
    expect(router.state.location.search).toBe('?page=2');
  });

  it('tells "nothing yet" from "nothing matches", and asks for an account first', async () => {
    stored = [];
    const { router } = renderApp('/transactions?search=zzz');
    expect(await screen.findByRole('heading', { name: 'No matching transactions' })).toBeInTheDocument();
    await router.navigate('/transactions');
    expect(await screen.findByRole('heading', { name: 'No transactions yet' })).toBeInTheDocument();
  });

  it('asks for an account first when there is none', async () => {
    accounts = [];
    renderApp('/transactions');
    expect(await screen.findByRole('link', { name: 'Go to accounts' })).toHaveAttribute('href', '/accounts');
    expect(screen.queryByRole('button', { name: 'Add transaction' })).not.toBeInTheDocument();
  });

  it('shows the API message for a bad link', async () => {
    server.use(http.get('*/api/transactions', () => problem(400, 'From must not be later than to.')));
    renderApp('/transactions?from=2026-05-01&to=2026-01-01');
    expect(await screen.findByRole('alert')).toHaveTextContent('From must not be later than to.');
    expect(screen.getByRole('button', { name: 'Clear filters' })).toBeInTheDocument();
  });
});

describe('income and expenses', () => {
  it('adds one, offering only active accounts and categories of the chosen type', async () => {
    const { user } = renderApp('/transactions');
    await user.click(await screen.findByRole('button', { name: 'Add transaction' }));

    expect(inDialog().getByLabelText('Account')).toHaveValue('');
    expect(optionNames('Account')).toEqual(['Choose…', 'Daily (AUD)', 'Savings (AUD)', 'Bangkok (THB)']);
    expect(optionNames('Category')).toEqual(['Choose…', 'Groceries', 'Rent']);
    await user.selectOptions(inDialog().getByLabelText('Category'), 'Rent');
    await user.selectOptions(inDialog().getByLabelText('Type'), 'Income');
    expect(optionNames('Category')).toEqual(['Choose…', 'Salary']);
    expect(inDialog().getByLabelText('Category')).toHaveValue('');

    await user.selectOptions(inDialog().getByLabelText('Category'), 'Salary');
    await user.selectOptions(inDialog().getByLabelText('Account'), 'Daily (AUD)');
    await user.type(inDialog().getByLabelText('Amount'), '99.95');
    await user.type(inDialog().getByLabelText('Description (optional)'), 'Bonus');
    await user.click(inDialog().getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Just added')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(sent).toEqual({
      method: 'POST',
      path: '/api/transactions',
      body: {
        type: 'Income',
        accountId: 'daily',
        categoryId: 'pay',
        amount: 99.95,
        transactionDate: today(),
        description: 'Bonus',
        notes: null,
      },
    });
  });

  it('preselects the account when there is only one', async () => {
    accounts = [account('daily', 'Daily'), account('old', 'Old bank', 'AUD', true)];
    const { user } = renderApp('/transactions');
    await user.click(await screen.findByRole('button', { name: 'Add transaction' }));
    expect(inDialog().getByLabelText('Account')).toHaveValue('daily');
  });

  it('checks the form before sending anything', async () => {
    const { user } = renderApp('/transactions');
    await user.click(await screen.findByRole('button', { name: 'Add transaction' }));
    await user.type(inDialog().getByLabelText('Amount'), '0');
    await user.clear(inDialog().getByLabelText('Date'));
    await user.type(inDialog().getByLabelText('Date'), '2999-01-01');
    await user.click(inDialog().getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Choose a category.')).toBeInTheDocument();
    expect(screen.getByText('Choose an account.')).toBeInTheDocument();
    expect(screen.getByText('Enter an amount above zero.')).toBeInTheDocument();
    expect(screen.getByText('The date cannot be in the future.')).toBeInTheDocument();
    expect(sent).toBeUndefined();
  });

  it('edits one, keeping an archived account and category it already uses', async () => {
    stored = [transaction({ id: 't1', accountId: 'old', categoryId: 'gone', notes: 'keep me' })];
    const { user } = renderApp('/transactions');
    await user.click(within(await screen.findByRole('list', { name: 'Transactions' })).getByRole('button'));

    expect(inDialog().getByLabelText('Account')).toHaveValue('old');
    expect(inDialog().getByLabelText('Category')).toHaveValue('gone');
    await user.clear(inDialog().getByLabelText('Amount'));
    await user.type(inDialog().getByLabelText('Amount'), '15');
    await user.click(inDialog().getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(sent).toMatchObject({
      method: 'PUT',
      path: '/api/transactions/t1',
      body: { accountId: 'old', categoryId: 'gone', amount: 15, notes: 'keep me' },
    });
  });

  it('deletes one after confirmation', async () => {
    const { user } = renderApp('/transactions');
    await user.click(await screen.findByRole('button', { name: /Weekly shop/ }));
    await user.click(inDialog().getByRole('button', { name: 'Delete' }));
    expect(sent).toBeUndefined();
    const confirm = within(screen.getByRole('alertdialog', { name: 'Delete transaction?' }));
    await user.click(confirm.getByRole('button', { name: 'Delete' }));

    await waitFor(() => expect(screen.queryByText('Weekly shop')).not.toBeInTheDocument());
    expect(sent).toEqual({ method: 'DELETE', path: '/api/transactions/t1' });
  });
});

describe('transfers', () => {
  it('adds one, only between accounts in the same currency', async () => {
    const { user } = renderApp('/transactions');
    await user.click(await screen.findByRole('button', { name: 'Transfer' }));

    await user.selectOptions(inDialog().getByLabelText('From'), 'Savings (AUD)');
    expect(optionNames('To')).toEqual(['Choose…', 'Daily (AUD)']);
    await user.selectOptions(inDialog().getByLabelText('To'), 'Daily (AUD)');
    await user.selectOptions(inDialog().getByLabelText('From'), 'Bangkok (THB)');
    expect(inDialog().getByLabelText('To')).toHaveValue('');
    expect(screen.getByText('You have no other account in this currency.')).toBeInTheDocument();

    await user.selectOptions(inDialog().getByLabelText('From'), 'Daily (AUD)');
    await user.selectOptions(inDialog().getByLabelText('To'), 'Savings (AUD)');
    await user.type(inDialog().getByLabelText('Amount'), '50');
    await user.click(inDialog().getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(sent).toEqual({
      method: 'POST',
      path: '/api/transfers',
      body: {
        fromAccountId: 'daily',
        toAccountId: 'savings',
        amount: 50,
        transactionDate: today(),
        description: null,
        notes: null,
      },
    });
  });

  it('edits both sides together, from either one', async () => {
    const { user } = renderApp('/transactions');
    await user.click(await screen.findByRole('button', { name: /Transfer in/ }));

    expect(await inDialog().findByLabelText('From')).toHaveValue('daily');
    expect(inDialog().getByLabelText('To')).toHaveValue('savings');
    await user.clear(inDialog().getByLabelText('Amount'));
    await user.type(inDialog().getByLabelText('Amount'), '250');
    await user.click(inDialog().getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(sent).toMatchObject({ method: 'PUT', path: '/api/transfers/tr1', body: { amount: 250 } });
  });

  it('deletes both sides together', async () => {
    const { user } = renderApp('/transactions');
    await user.click(await screen.findByRole('button', { name: /Transfer out/ }));
    await user.click(await inDialog().findByRole('button', { name: 'Delete' }));
    const confirm = within(screen.getByRole('alertdialog', { name: 'Delete transfer?' }));
    await user.click(confirm.getByRole('button', { name: 'Delete' }));

    await waitFor(() => expect(screen.queryByText('Put aside')).not.toBeInTheDocument());
    expect(sent).toEqual({ method: 'DELETE', path: '/api/transfers/tr1' });
  });
});
