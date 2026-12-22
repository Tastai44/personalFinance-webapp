import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { expect, it, vi } from 'vitest';

import { renderApp } from '@/test/renderApp';
import { server, session } from '@/test/server';

vi.mock('@/features/accounts/pages/AccountsPage', () => {
  throw new TypeError('Failed to fetch dynamically imported module');
});

it('keeps the menu usable when a page cannot be downloaded', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  server.use(http.post('*/api/auth/refresh', () => HttpResponse.json(session())));
  const { user } = renderApp('/');

  await user.click(await screen.findByRole('link', { name: 'Accounts' }));
  expect(await screen.findByRole('heading', { name: 'This page could not be opened' })).toBeInTheDocument();

  await user.click(screen.getAllByRole('link', { name: 'Budgets' })[0]!);
  expect(await screen.findByRole('heading', { name: 'Budgets' })).toBeInTheDocument();
});
