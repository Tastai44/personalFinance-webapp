import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';

import { addMonths, currentMonth, formatMonth } from '@/lib/dates';
import type { BudgetResponse, CategoryResponse } from '@/services/api/types';
import { renderApp } from '@/test/renderApp';
import { problem, server, session } from '@/test/server';

const category = (id: string, name: string, values: Partial<CategoryResponse> = {}): CategoryResponse => ({
  id,
  name,
  type: 'Expense',
  color: '#EF6C00',
  icon: 'cart',
  isDefault: true,
  isArchived: false,
  ...values,
});

const budget = (values: Partial<BudgetResponse> & { id: string }): BudgetResponse => ({
  categoryId: 'food',
  categoryName: 'Groceries',
  year: 2026,
  month: 3,
  amount: 500,
  currency: 'AUD',
  spent: 320,
  remaining: 180,
  utilisationPercent: 64,
  isOverBudget: false,
  status: 'OnTrack',
  ...values,
});

let stored: BudgetResponse[];
let sent: { method: string; path: string; body?: unknown } | undefined;

beforeEach(() => {
  sent = undefined;
  stored = [
    budget({ id: 'b1' }),
    budget({
      id: 'b2',
      categoryId: 'fun',
      categoryName: 'Entertainment',
      amount: 100,
      spent: 130,
      remaining: -30,
      utilisationPercent: 130,
      isOverBudget: true,
      status: 'Exceeded',
    }),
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
    http.get('*/api/categories', () =>
      HttpResponse.json([
        category('food', 'Groceries'),
        category('fun', 'Entertainment'),
        category('rent', 'Rent'),
        category('old', 'Old habit', { isArchived: true }),
        category('pay', 'Salary', { type: 'Income' }),
      ]),
    ),
    http.get('*/api/reports/budget-performance', ({ request }) => {
      const query = new URL(request.url).searchParams;
      const [year, month] = [Number(query.get('Year')), Number(query.get('Month'))];
      const budgets = stored.filter((b) => b.year === year && b.month === month);
      const totals = {
        currency: 'AUD',
        totalBudgeted: 600,
        totalSpent: 450,
        totalRemaining: 150,
        utilisationPercent: 75,
        onTrackCount: 1,
        warningCount: 0,
        exceededCount: 1,
      };
      return HttpResponse.json({ year, month, budgets, totals: budgets.length ? [totals] : [] });
    }),
    http.post('*/api/budgets', async ({ request }) => {
      await record(request);
      const created = budget({ id: 'b3', categoryId: 'rent', categoryName: 'Rent' });
      stored = [...stored, created];
      return HttpResponse.json(created, { status: 201 });
    }),
    http.put('*/api/budgets/:id', async ({ request }) => {
      await record(request);
      return HttpResponse.json(stored[0]);
    }),
    http.delete('*/api/budgets/:id', async ({ request, params }) => {
      await record(request);
      stored = stored.filter((b) => b.id !== params.id);
      return new HttpResponse(null, { status: 204 });
    }),
    http.post('*/api/budgets/copy', async ({ request }) => {
      await record(request);
      const created = [budget({ id: 'b4', month: 4 })];
      stored = [...stored, ...created];
      return HttpResponse.json({ created, skippedCount: 1 });
    }),
  );
});

const inDialog = () => within(screen.getByRole('dialog'));

describe('budgets', () => {
  it('shows spending, status in words, and totals', async () => {
    renderApp('/budgets?month=2026-03');

    const rows = within(await screen.findByRole('list', { name: 'Budgets' })).getAllByRole('button');
    expect(rows.map((row) => row.textContent!.replace(/\u00a0/g, ' '))).toEqual([
      'Groceries 64%AUD 320.00 of AUD 500.00 On track · AUD 180.00 left',
      'Entertainment 130%AUD 130.00 of AUD 100.00 Over budget · AUD 30.00 over',
    ]);
    expect(screen.getByRole('heading', { name: 'March 2026' })).toBeInTheDocument();
    expect(screen.getByText('Budgeted').parentElement).toHaveTextContent('AUD 600.00');
    expect(screen.getByText('Left').parentElement).toHaveTextContent('AUD 150.00');
  });

  it('starts at the current month and moves between months', async () => {
    stored = [];
    const { user, router } = renderApp('/budgets');
    const now = currentMonth();

    expect(
      await screen.findByRole('heading', { name: `No budgets for ${formatMonth(now)}` }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Previous month' }));
    const before = formatMonth(addMonths(now, -1));
    expect(await screen.findByRole('heading', { name: `No budgets for ${before}` })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'This month' }));
    expect(screen.getByRole('heading', { name: formatMonth(now) })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'This month' })).not.toBeInTheDocument();

    await router.navigate('/budgets?month=nonsense');
    expect(await screen.findByRole('heading', { name: formatMonth(now) })).toBeInTheDocument();
  });

  it('adds one for the month on screen, offering only categories without a budget', async () => {
    const { user } = renderApp('/budgets?month=2026-03');
    await user.click(await screen.findByRole('button', { name: 'Add budget' }));

    const options = within(inDialog().getByLabelText('Category')).getAllByRole('option');
    expect(options.map((option) => option.textContent)).toEqual(['Choose…', 'Rent']);
    await user.click(inDialog().getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('Choose a category.')).toBeInTheDocument();
    expect(sent).toBeUndefined();

    await user.selectOptions(inDialog().getByLabelText('Category'), 'Rent');
    await user.type(inDialog().getByLabelText('Monthly limit'), '1800');
    await user.click(inDialog().getByRole('button', { name: 'Save' }));

    expect(await screen.findByRole('button', { name: /Rent/ })).toBeInTheDocument();
    expect(sent).toEqual({
      method: 'POST',
      path: '/api/budgets',
      body: { categoryId: 'rent', year: 2026, month: 3, amount: 1800, currency: 'AUD' },
    });
  });

  it('edits the limit, and shows what the API says when it refuses', async () => {
    const { user } = renderApp('/budgets?month=2026-03');
    await user.click(await screen.findByRole('button', { name: /Groceries/ }));
    expect(screen.getByRole('dialog', { name: 'Edit Groceries budget' })).toBeInTheDocument();
    expect(inDialog().queryByLabelText('Category')).not.toBeInTheDocument();

    server.use(http.put('*/api/budgets/:id', () => problem(404, 'Budget not found.'), { once: true }));
    await user.clear(inDialog().getByLabelText('Monthly limit'));
    await user.type(inDialog().getByLabelText('Monthly limit'), '550');
    await user.click(inDialog().getByRole('button', { name: 'Save' }));
    expect(await inDialog().findByRole('alert')).toHaveTextContent('Budget not found.');

    await user.click(inDialog().getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(sent).toEqual({
      method: 'PUT',
      path: '/api/budgets/b1',
      body: { amount: 550, currency: 'AUD' },
    });
  });

  it('deletes one after confirmation', async () => {
    const { user } = renderApp('/budgets?month=2026-03');
    await user.click(await screen.findByRole('button', { name: /Groceries/ }));
    await user.click(inDialog().getByRole('button', { name: 'Delete' }));
    expect(sent).toBeUndefined();
    const confirm = within(screen.getByRole('alertdialog', { name: 'Delete Groceries budget?' }));
    await user.click(confirm.getByRole('button', { name: 'Delete' }));

    await waitFor(() => expect(screen.queryByRole('button', { name: /Groceries/ })).not.toBeInTheDocument());
    expect(sent).toEqual({ method: 'DELETE', path: '/api/budgets/b1' });
  });

  it('copies last month and says what was skipped, only under that month', async () => {
    const { user } = renderApp('/budgets?month=2026-04');
    await screen.findByRole('heading', { name: 'No budgets for April 2026' });
    await user.click(screen.getByRole('button', { name: 'Copy last month' }));

    expect(await screen.findByText(/^Copied 1 budget from March 2026\. Skipped 1:/)).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: /Groceries/ })).toBeInTheDocument();
    expect(sent?.body).toEqual({ fromYear: 2026, fromMonth: 3, toYear: 2026, toMonth: 4 });

    await user.click(screen.getByRole('button', { name: 'Next month' }));
    expect(screen.queryByText(/^Copied/)).not.toBeInTheDocument();
  });

  it('explains when there is nothing to copy', async () => {
    const message = 'There are no budgets in the month you want to copy from.';
    server.use(http.post('*/api/budgets/copy', () => problem(404, message)));
    const { user } = renderApp('/budgets?month=2026-03');
    await user.click(await screen.findByRole('button', { name: 'Copy last month' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(message);
  });

  it('offers a retry when the budgets cannot be loaded', async () => {
    let broken = true;
    server.use(
      http.get('*/api/reports/budget-performance', () => (broken ? problem(403, 'Not allowed.') : undefined)),
    );
    const { user } = renderApp('/budgets?month=2026-03');
    expect(await screen.findByRole('alert')).toHaveTextContent('Not allowed.');
    broken = false;
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('list', { name: 'Budgets' })).toBeInTheDocument();
  });
});
