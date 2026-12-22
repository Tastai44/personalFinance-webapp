import { screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';

import { currentMonth, formatMonth } from '@/lib/dates';
import { renderApp } from '@/test/renderApp';
import { problem, server, session } from '@/test/server';

const text = (element: Element) => element.textContent!.replace(/\u00a0/g, ' ');

const account = (name: string, balance: number, isArchived = false) => ({
  accountId: name,
  name,
  type: 'Everyday',
  currency: 'AUD',
  balance,
  isArchived,
});

const budget = (categoryName: string, utilisationPercent: number, status: string) => ({
  id: categoryName,
  categoryId: categoryName,
  categoryName,
  ...currentMonth(),
  amount: 100,
  currency: 'AUD',
  spent: utilisationPercent,
  remaining: 100 - utilisationPercent,
  utilisationPercent,
  isOverBudget: utilisationPercent > 100,
  status,
});

let budgets: ReturnType<typeof budget>[];

beforeEach(() => {
  budgets = [
    budget('Groceries', 40, 'OnTrack'),
    budget('Dining Out', 85, 'Warning'),
    budget('Fun', 130, 'Exceeded'),
  ];
  server.use(
    http.post('*/api/auth/refresh', () => HttpResponse.json(session())),
    http.get('*/api/reports/account-balances', () =>
      HttpResponse.json({
        totals: [{ currency: 'AUD', assets: 1500, liabilities: 250, netWorth: 1250 }],
        accounts: [
          account('Daily', 1400),
          account('Visa', -250),
          account('Old', 100, true),
          account('Empty', 0, true),
        ],
      }),
    ),
    http.get('*/api/reports/monthly-summary', () =>
      HttpResponse.json({
        ...currentMonth(),
        currencies: [
          {
            currency: 'AUD',
            totalIncome: 3000,
            totalExpenses: 255,
            netCashFlow: 2745,
            transactionCount: 4,
            highestExpense: {
              transactionId: 't1',
              amount: 130,
              categoryName: 'Fun',
              description: null,
              transactionDate: '2026-03-05',
            },
            mostUsedExpenseCategory: null,
          },
        ],
      }),
    ),
    http.get('*/api/reports/budget-performance', () =>
      HttpResponse.json({ ...currentMonth(), totals: [], budgets }),
    ),
    http.get('*/api/transactions', ({ request }) => {
      expect(new URL(request.url).searchParams.get('PageSize')).toBe('5');
      return HttpResponse.json({
        items: [
          {
            id: 't1',
            type: 'Expense',
            accountId: 'Daily',
            accountName: 'Daily',
            categoryId: 'Fun',
            categoryName: 'Fun',
            amount: 130,
            currency: 'AUD',
            transactionDate: '2026-03-05',
            description: 'Concert',
            notes: null,
            transferId: null,
            createdAt: '2026-03-05T00:00:00Z',
            updatedAt: '2026-03-05T00:00:00Z',
          },
        ],
        page: 1,
        pageSize: 5,
        totalCount: 1,
      });
    }),
  );
});

describe('dashboard', () => {
  it('shows net worth, counting archived accounts that still hold money', async () => {
    renderApp('/');

    expect(await screen.findByText('AUD 1,250.00')).toBeInTheDocument();
    expect(screen.getByText('AUD 1,500.00 owned, AUD 250.00 owed')).toBeInTheDocument();
    const rows = within(screen.getByRole('list', { name: 'Account balances' })).getAllByRole('listitem');
    expect(rows.map(text)).toEqual(['DailyAUD 1,400.00', 'Visa-AUD 250.00', 'Old (archived)AUD 100.00']);
  });

  it('shows this month, budgets that need attention with the worst first, and recent transactions', async () => {
    renderApp('/');

    expect(await screen.findByRole('heading', { name: formatMonth(currentMonth()) })).toBeInTheDocument();
    expect(text(await screen.findByLabelText('This month in AUD'))).toBe(
      'IncomeAUD 3,000.00ExpensesAUD 255.00NetAUD 2,745.00',
    );
    expect(screen.getByText(/^Largest expense: Fun, AUD.130\.00 on 5 Mar 2026$/)).toBeInTheDocument();

    const watched = within(await screen.findByRole('list', { name: 'Budgets to watch' })).getAllByRole(
      'listitem',
    );
    expect(watched.map((row) => text(row).split(' ')[0])).toEqual(['Fun', 'Dining']);
    const recent = await screen.findByRole('list', { name: 'Recent transactions' });
    expect(text(recent)).toBe('ConcertFun · Daily · 5 Mar 2026-AUD 130.00');
  });

  it('is reassuring when every budget is on track', async () => {
    budgets = [budget('Groceries', 40, 'OnTrack')];
    renderApp('/');
    expect(await screen.findByText('All your budgets are on track.')).toBeInTheDocument();
  });

  it('keeps the other cards when one fails, and retries that one', async () => {
    let broken = true;
    server.use(
      http.get('*/api/reports/monthly-summary', () => (broken ? problem(403, 'Not allowed.') : undefined)),
    );
    const { user } = renderApp('/');

    expect(await screen.findByRole('alert')).toHaveTextContent('Not allowed.');
    expect(await screen.findByText('AUD 1,250.00')).toBeInTheDocument();
    broken = false;
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByLabelText('This month in AUD')).toBeInTheDocument();
  });

  it('points a new user to accounts', async () => {
    server.use(
      http.get('*/api/reports/account-balances', () => HttpResponse.json({ totals: [], accounts: [] })),
    );
    renderApp('/');
    expect(
      await screen.findByRole('heading', { name: 'Welcome! Start with an account' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to accounts' })).toHaveAttribute('href', '/accounts');
  });
});
