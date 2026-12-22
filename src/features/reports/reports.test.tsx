import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';

import { currentMonth, monthRange } from '@/lib/dates';
import { renderApp } from '@/test/renderApp';
import { problem, server, session } from '@/test/server';

const text = (element: Element) => element.textContent!.replace(/\u00a0/g, ' ');

const month = (m: number, income: number, expenses: number) => ({
  year: 2026,
  month: m,
  income,
  expenses,
  netCashFlow: income - expenses,
});

const cashFlow = (currency: string, months: ReturnType<typeof month>[]) => {
  const totalIncome = months.reduce((sum, m) => sum + m.income, 0);
  const totalExpenses = months.reduce((sum, m) => sum + m.expenses, 0);
  return { currency, totalIncome, totalExpenses, netCashFlow: totalIncome - totalExpenses, months };
};

let currencies: ReturnType<typeof cashFlow>[];
let lastQuery: URLSearchParams;

beforeEach(() => {
  currencies = [
    cashFlow('AUD', [month(1, 3000, 1000), month(2, 3000, 1500.5), month(3, 0, 0)]),
    cashFlow('THB', [month(1, 0, 0), month(2, 0, 900), month(3, 0, 0)]),
  ];
  server.use(
    http.post('*/api/auth/refresh', () => HttpResponse.json(session())),
    http.get('*/api/reports/income-vs-expenses', ({ request }) => {
      lastQuery = new URL(request.url).searchParams;
      return HttpResponse.json({ from: lastQuery.get('From'), to: lastQuery.get('To'), currencies });
    }),
    http.get('*/api/reports/category-spending', () =>
      HttpResponse.json({
        from: '2026-01-01',
        to: '2026-03-31',
        currencies: [
          {
            currency: 'AUD',
            totalExpenses: 2500.5,
            categories: [
              {
                categoryId: 'rent',
                categoryName: 'Rent',
                amount: 2000,
                percentageOfTotal: 79.98,
                transactionCount: 2,
              },
              {
                categoryId: 'food',
                categoryName: 'Groceries',
                amount: 500.5,
                percentageOfTotal: 20.02,
                transactionCount: 4,
              },
            ],
          },
        ],
      }),
    ),
  );
});

describe('reports', () => {
  it('shows totals, the average, and every month to screen readers', async () => {
    renderApp('/reports');

    const totals = await screen.findByLabelText('Totals in AUD');
    expect(text(totals)).toBe(
      'IncomeAUD 6,000.00ExpensesAUD 2,500.50NetAUD 3,499.50Average expenses per monthAUD 833.50',
    );
    const chart = screen.getByRole('group', { name: 'Income and expenses per month in AUD' });
    expect(
      within(chart)
        .getAllByRole('img')
        .map((bar) => bar.getAttribute('aria-label')!.replace(/\u00a0/g, ' ')),
    ).toEqual([
      'January 2026: income AUD 3,000.00, expenses AUD 1,000.00',
      'February 2026: income AUD 3,000.00, expenses AUD 1,500.50',
      'March 2026: income AUD 0.00, expenses AUD 0.00',
    ]);
  });

  it('has the same numbers in a table, with the change from month to month', async () => {
    renderApp('/reports');

    const table = await screen.findByRole('table', { hidden: true });
    const rows = within(table).getAllByRole('row', { hidden: true });
    expect(rows.slice(1).map((row) => [...row.children].map(text))).toEqual([
      ['January 2026', 'AUD 3,000.00', 'AUD 1,000.00', 'AUD 2,000.00', '–'],
      ['February 2026', 'AUD 3,000.00', 'AUD 1,500.50', 'AUD 1,499.50', '+AUD 500.50'],
      ['March 2026', 'AUD 0.00', 'AUD 0.00', 'AUD 0.00', '-AUD 1,500.50'],
    ]);
  });

  it('shows a month in detail while it is hovered', async () => {
    const { user } = renderApp('/reports');
    const february = await screen.findByRole('img', { name: /^February/ });

    await user.hover(february);
    expect(screen.getByText('February 2026', { selector: 'p' })).toBeInTheDocument();
    await user.unhover(february);
    expect(screen.queryByText('February 2026', { selector: 'p' })).not.toBeInTheDocument();
  });

  it('links each category to its transactions in the period', async () => {
    renderApp('/reports?period=this-month');

    const { from, to } = monthRange(currentMonth());
    expect(await screen.findByRole('link', { name: 'Rent' })).toHaveAttribute(
      'href',
      `/transactions?type=Expense&category=rent&from=${from}&to=${to}`,
    );
    expect(text(screen.getByRole('list', { name: 'Spending by category' }))).toContain(
      'RentAUD 2,000.00 (80%)',
    );
  });

  it('changes the period and the currency through the URL', async () => {
    const { user, router } = renderApp('/reports');

    await user.selectOptions(await screen.findByLabelText('Currency'), 'THB');
    expect(await screen.findByLabelText('Totals in THB')).toBeInTheDocument();
    expect(screen.getByText('No expenses in this period.')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Period'), 'This month');
    expect(router.state.location.search).toBe('?currency=THB&period=this-month');
    const { from, to } = monthRange(currentMonth());
    await waitFor(() => expect(Object.fromEntries(lastQuery)).toEqual({ From: from, To: to }));
  });

  it('leaves the chart out for a single month', async () => {
    currencies = [cashFlow('AUD', [month(1, 3000, 1000)])];
    renderApp('/reports?period=this-month');

    expect(text(await screen.findByLabelText('Totals in AUD'))).not.toContain('Average');
    expect(screen.queryByRole('group')).not.toBeInTheDocument();
  });

  it('says so when there is nothing, and offers a retry on failure', async () => {
    currencies = [];
    const { router, user } = renderApp('/reports');
    expect(await screen.findByRole('heading', { name: 'Nothing to report' })).toBeInTheDocument();

    let broken = true;
    server.use(
      http.get('*/api/reports/category-spending', () => (broken ? problem(403, 'Not allowed.') : undefined)),
    );
    await router.navigate('/profile');
    await router.navigate('/reports?period=last-year');
    expect(await screen.findByRole('alert')).toHaveTextContent('Not allowed.');
    broken = false;
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('heading', { name: 'Nothing to report' })).toBeInTheDocument();
  });
});
