import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';

import type { AccountResponse, Schema } from '@/services/api/types';
import { renderApp } from '@/test/renderApp';
import { problem, server, session } from '@/test/server';

function account(values: Partial<AccountResponse> & { id: string; name: string }): AccountResponse {
  return {
    type: 'Everyday',
    currency: 'AUD',
    openingBalance: 0,
    currentBalance: 0,
    description: null,
    isArchived: false,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
    ...values,
  };
}

/** What the fake API holds; the handlers below change it, so the page must refetch to be right. */
let stored: AccountResponse[];
let sent: { method: string; body: unknown } | undefined;

beforeEach(() => {
  sent = undefined;
  stored = [
    account({
      id: 'a1',
      name: 'Daily',
      currentBalance: 1234.5,
      openingBalance: 100,
      description: 'Main one',
    }),
    account({ id: 'a2', name: 'Visa', type: 'CreditCard', currentBalance: -250 }),
    account({ id: 'a3', name: 'Old bank', isArchived: true }),
  ];
  const setArchived = (id: unknown, isArchived: boolean) => {
    stored = stored.map((a) => (a.id === id ? { ...a, isArchived } : a));
    return new HttpResponse(null, { status: 204 });
  };
  server.use(
    http.post('*/api/auth/refresh', () => HttpResponse.json(session())),
    http.get('*/api/accounts', ({ request }) => {
      const all = new URL(request.url).searchParams.get('includeArchived') === 'true';
      return HttpResponse.json(stored.filter((a) => all || !a.isArchived));
    }),
    http.post('*/api/accounts', async ({ request }) => {
      const body = (await request.json()) as Schema<'SaveAccountRequest'>;
      sent = { method: 'POST', body };
      const created = account({ id: 'a4', name: body.name, currentBalance: body.openingBalance });
      stored = [...stored, created];
      return HttpResponse.json(created, { status: 201 });
    }),
    http.put('*/api/accounts/:id', async ({ request, params }) => {
      const body = (await request.json()) as Schema<'SaveAccountRequest'>;
      sent = { method: 'PUT', body };
      stored = stored.map((a) => (a.id === params.id ? { ...a, name: body.name } : a));
      return HttpResponse.json(stored.find((a) => a.id === params.id));
    }),
    http.post('*/api/accounts/:id/archive', ({ params }) => setArchived(params.id, true)),
    http.post('*/api/accounts/:id/unarchive', ({ params }) => setArchived(params.id, false)),
    http.delete('*/api/accounts/:id', ({ params }) => {
      stored = stored.filter((a) => a.id !== params.id);
      return new HttpResponse(null, { status: 204 });
    }),
  );
});

describe('accounts', () => {
  it('lists active accounts with their balances, and archived ones on request', async () => {
    const { user } = renderApp('/accounts');

    expect(await screen.findByRole('heading', { name: 'Daily' })).toBeInTheDocument();
    expect(screen.getByText('AUD 1,234.50')).toBeInTheDocument();
    expect(screen.getByText('-AUD 250.00')).toBeInTheDocument();
    expect(screen.getByText('Credit card')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Old bank' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('checkbox', { name: 'Show archived (1)' }));
    expect(screen.getByRole('heading', { name: 'Old bank' })).toBeInTheDocument();
  });

  it('adds the first account, in the main currency by default', async () => {
    stored = [];
    const { user } = renderApp('/accounts');

    await screen.findByRole('heading', { name: 'No accounts yet' });
    await user.click(screen.getByRole('button', { name: 'Add account' }));
    await user.type(screen.getByLabelText('Name'), ' Travel card ');
    await user.selectOptions(screen.getByLabelText('Type'), 'Credit card');
    await user.clear(screen.getByLabelText('Opening balance'));
    await user.type(screen.getByLabelText('Opening balance'), '-99.50');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByRole('heading', { name: 'Travel card' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(sent).toEqual({
      method: 'POST',
      body: {
        name: 'Travel card',
        type: 'CreditCard',
        currency: 'AUD',
        openingBalance: -99.5,
        description: null,
      },
    });
  });

  it('checks the form before sending anything', async () => {
    const { user } = renderApp('/accounts');

    await user.click(await screen.findByRole('button', { name: 'Add account' }));
    await user.clear(screen.getByLabelText('Opening balance'));
    await user.type(screen.getByLabelText('Opening balance'), '1,000');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Enter a name.')).toBeInTheDocument();
    expect(screen.getByText(/Enter an amount such as/)).toBeInTheDocument();
    expect(sent).toBeUndefined();
  });

  it('edits an account, sending back the fields that were not touched', async () => {
    const { user } = renderApp('/accounts');

    await user.click(await screen.findByRole('button', { name: 'Edit Daily' }));
    await user.clear(screen.getByLabelText('Name'));
    await user.type(screen.getByLabelText('Name'), 'Everyday');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByRole('heading', { name: 'Everyday' })).toBeInTheDocument();
    expect(sent).toEqual({
      method: 'PUT',
      body: {
        name: 'Everyday',
        type: 'Everyday',
        currency: 'AUD',
        openingBalance: 100,
        description: 'Main one',
      },
    });
  });

  it('keeps the form open with the API message when the name is taken', async () => {
    const message = 'You already have an active account with this name.';
    server.use(http.post('*/api/accounts', () => problem(409, message)));
    const { user } = renderApp('/accounts');

    await user.click(await screen.findByRole('button', { name: 'Add account' }));
    await user.type(screen.getByLabelText('Name'), 'Daily');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    const dialog = screen.getByRole('dialog', { name: 'Add account' });
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(message);
    expect(screen.getByLabelText('Name')).toHaveValue('Daily');
  });

  it('puts API validation errors next to their inputs', async () => {
    server.use(
      http.post('*/api/accounts', () => problem(400, 'Invalid.', { currency: ['Unknown currency.'] })),
    );
    const { user } = renderApp('/accounts');

    await user.click(await screen.findByRole('button', { name: 'Add account' }));
    await user.type(screen.getByLabelText('Name'), 'Daily');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() =>
      expect(screen.getByLabelText('Currency')).toHaveAccessibleDescription('Unknown currency.'),
    );
  });

  it('archives and restores an account', async () => {
    const { user } = renderApp('/accounts');

    await user.click(await screen.findByRole('button', { name: 'Archive Visa' }));
    await user.click(await screen.findByRole('checkbox', { name: 'Show archived (2)' }));
    await user.click(screen.getByRole('button', { name: 'Restore Visa' }));

    expect(await screen.findByRole('button', { name: 'Archive Visa' })).toBeInTheDocument();
  });

  it('says why an account could not be restored', async () => {
    const message = 'You already have an active account with this name.';
    server.use(http.post('*/api/accounts/:id/unarchive', () => problem(409, message)));
    const { user } = renderApp('/accounts');

    await user.click(await screen.findByRole('checkbox', { name: 'Show archived (1)' }));
    await user.click(screen.getByRole('button', { name: 'Restore Old bank' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(message);
  });

  it('deletes an account only after confirmation', async () => {
    const { user } = renderApp('/accounts');

    await user.click(await screen.findByRole('button', { name: 'Delete Visa' }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.getByRole('heading', { name: 'Visa' })).toBeInTheDocument();
    expect(stored).toHaveLength(3);

    await user.click(screen.getByRole('button', { name: 'Delete Visa' }));
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Visa' })).not.toBeInTheDocument());
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('explains why an account with transactions cannot be deleted', async () => {
    const message = 'This account has transactions and cannot be deleted. Archive it instead.';
    server.use(http.delete('*/api/accounts/:id', () => problem(409, message)));
    const { user } = renderApp('/accounts');

    await user.click(await screen.findByRole('button', { name: 'Delete Daily' }));
    await user.click(screen.getByRole('button', { name: 'Delete' }));

    const dialog = screen.getByRole('alertdialog');
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(message);
  });

  it('offers a retry when the list cannot be loaded', async () => {
    let broken = true;
    server.use(
      http.get('*/api/accounts', () => (broken ? problem(403, 'Not allowed.') : HttpResponse.json(stored))),
    );
    const { user } = renderApp('/accounts');

    expect(await screen.findByRole('alert')).toHaveTextContent('Not allowed.');
    broken = false;
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('heading', { name: 'Daily' })).toBeInTheDocument();
  });
});
