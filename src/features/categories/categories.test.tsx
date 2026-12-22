import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';

import type { CategoryResponse, Schema } from '@/services/api/types';
import { renderApp } from '@/test/renderApp';
import { problem, server, session } from '@/test/server';

function category(values: Partial<CategoryResponse> & { id: string; name: string }): CategoryResponse {
  return { type: 'Expense', color: '#EF6C00', icon: 'cart', isDefault: false, isArchived: false, ...values };
}

let stored: CategoryResponse[];
let sent: { method: string; body: unknown } | undefined;

beforeEach(() => {
  sent = undefined;
  stored = [
    category({ id: 'c1', name: 'Groceries' }),
    category({ id: 'c2', name: 'Hobbies', icon: 'rocket', color: null }),
    category({ id: 'c3', name: 'Old habit', isArchived: true }),
    category({ id: 'c4', name: 'Salary', type: 'Income', icon: 'briefcase' }),
  ];
  const setArchived = (id: unknown, isArchived: boolean) => {
    stored = stored.map((c) => (c.id === id ? { ...c, isArchived } : c));
    return new HttpResponse(null, { status: 204 });
  };
  server.use(
    http.post('*/api/auth/refresh', () => HttpResponse.json(session())),
    http.get('*/api/categories', ({ request }) => {
      const all = new URL(request.url).searchParams.get('includeArchived') === 'true';
      return HttpResponse.json(stored.filter((c) => all || !c.isArchived));
    }),
    http.post('*/api/categories', async ({ request }) => {
      const body = (await request.json()) as Schema<'CreateCategoryRequest'>;
      sent = { method: 'POST', body };
      const created = category({ id: 'c5', name: body.name, type: body.type ?? 'Expense' });
      stored = [...stored, created];
      return HttpResponse.json(created, { status: 201 });
    }),
    http.put('*/api/categories/:id', async ({ request, params }) => {
      const body = (await request.json()) as Schema<'UpdateCategoryRequest'>;
      sent = { method: 'PUT', body };
      stored = stored.map((c) => (c.id === params.id ? { ...c, ...body } : c));
      return HttpResponse.json(stored.find((c) => c.id === params.id));
    }),
    http.post('*/api/categories/:id/archive', ({ params }) => setArchived(params.id, true)),
    http.post('*/api/categories/:id/unarchive', ({ params }) => setArchived(params.id, false)),
    http.delete('*/api/categories/:id', ({ params }) => {
      stored = stored.filter((c) => c.id !== params.id);
      return new HttpResponse(null, { status: 204 });
    }),
  );
});

describe('categories', () => {
  it('lists expenses and income apart, with archived ones on request', async () => {
    const { user } = renderApp('/categories');

    const expenses = await screen.findByRole('region', { name: 'Expenses' });
    const income = screen.getByRole('region', { name: 'Income' });
    expect(within(expenses).getByText('Groceries')).toBeInTheDocument();
    expect(within(income).getByText('Salary')).toBeInTheDocument();
    expect(within(expenses).queryByText('Salary')).not.toBeInTheDocument();
    expect(screen.queryByText('Old habit')).not.toBeInTheDocument();

    await user.click(screen.getByRole('checkbox', { name: 'Show archived (1)' }));
    expect(within(expenses).getByText('Old habit')).toBeInTheDocument();
  });

  it('adds a category with a type, colour and icon', async () => {
    const { user } = renderApp('/categories');

    await user.click(await screen.findByRole('button', { name: 'Add category' }));
    await user.type(screen.getByLabelText('Name'), ' Tutoring ');
    await user.selectOptions(screen.getByLabelText('Type'), 'Income');
    fireEvent.input(screen.getByLabelText('Colour'), { target: { value: '#3949ab' } });
    await user.click(screen.getByRole('radio', { name: 'Book' }));
    await user.click(screen.getByRole('button', { name: 'Save' }));

    const income = screen.getByRole('region', { name: 'Income', hidden: true });
    expect(await within(income).findByText('Tutoring')).toBeInTheDocument();
    expect(sent).toEqual({
      method: 'POST',
      body: { name: 'Tutoring', type: 'Income', color: '#3949ab', icon: 'book' },
    });
  });

  it('asks for a name before sending anything', async () => {
    const { user } = renderApp('/categories');

    await user.click(await screen.findByRole('button', { name: 'Add category' }));
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Enter a name.')).toBeInTheDocument();
    expect(sent).toBeUndefined();
  });

  it('edits without offering the type, and keeps an icon it does not know', async () => {
    const { user } = renderApp('/categories');

    await user.click(await screen.findByRole('button', { name: 'Edit Hobbies' }));
    expect(screen.queryByLabelText('Type')).not.toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'rocket' })).toBeChecked();
    await user.clear(screen.getByLabelText('Name'));
    await user.type(screen.getByLabelText('Name'), 'Models');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Models')).toBeInTheDocument();
    expect(sent).toEqual({ method: 'PUT', body: { name: 'Models', color: '#757575', icon: 'rocket' } });
  });

  it('keeps the form open with the API message when the name is taken', async () => {
    const message = 'You already have an active category of this type with this name.';
    server.use(http.post('*/api/categories', () => problem(409, message)));
    const { user } = renderApp('/categories');

    await user.click(await screen.findByRole('button', { name: 'Add category' }));
    await user.type(screen.getByLabelText('Name'), 'Groceries');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    const dialog = screen.getByRole('dialog', { name: 'Add category' });
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(message);
  });

  it('archives and restores a category', async () => {
    const { user } = renderApp('/categories');

    await user.click(await screen.findByRole('button', { name: 'Archive Groceries' }));
    await user.click(await screen.findByRole('checkbox', { name: 'Show archived (2)' }));
    await user.click(screen.getByRole('button', { name: 'Restore Groceries' }));

    expect(await screen.findByRole('button', { name: 'Archive Groceries' })).toBeInTheDocument();
  });

  it('says why a category could not be restored', async () => {
    const message = 'You already have an active category of this type with this name.';
    server.use(http.post('*/api/categories/:id/unarchive', () => problem(409, message)));
    const { user } = renderApp('/categories');

    await user.click(await screen.findByRole('checkbox', { name: 'Show archived (1)' }));
    await user.click(screen.getByRole('button', { name: 'Restore Old habit' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(message);
  });

  it('deletes after confirmation, and explains when the category is in use', async () => {
    const message = 'This category is in use and cannot be deleted. Archive it instead.';
    server.use(http.delete('*/api/categories/c1', () => problem(409, message)));
    const { user } = renderApp('/categories');

    await user.click(await screen.findByRole('button', { name: 'Delete Groceries' }));
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(message);
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    await user.click(screen.getByRole('button', { name: 'Delete Salary' }));
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(screen.queryByText('Salary')).not.toBeInTheDocument());
    expect(screen.getByText('Groceries')).toBeInTheDocument();
  });

  it('offers a retry when the list cannot be loaded', async () => {
    let broken = true;
    server.use(
      http.get('*/api/categories', () => (broken ? problem(403, 'Not allowed.') : HttpResponse.json(stored))),
    );
    const { user } = renderApp('/categories');

    expect(await screen.findByRole('alert')).toHaveTextContent('Not allowed.');
    broken = false;
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('Groceries')).toBeInTheDocument();
  });
});
