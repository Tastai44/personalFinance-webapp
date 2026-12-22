import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { tokenStore } from '@/services/api/tokenStore';
import { renderApp } from '@/test/renderApp';
import { problem, server, session, testUser } from '@/test/server';

beforeEach(() => {
  server.use(http.post('*/api/auth/refresh', () => HttpResponse.json(session())));
});

async function openProfile() {
  const app = renderApp('/profile');
  const details = within(await screen.findByRole('form', { name: 'Your details' }));
  const password = within(screen.getByRole('form', { name: 'Change password' }));
  const fillPassword = async (current: string, next: string, repeat = next) => {
    await app.user.type(password.getByLabelText('Current password'), current);
    await app.user.type(password.getByLabelText('New password'), next);
    await app.user.type(password.getByLabelText('Repeat new password'), repeat);
    await app.user.click(password.getByRole('button', { name: 'Change password' }));
  };
  return { ...app, details, password, fillPassword };
}

describe('profile details', () => {
  it('saves the name and currency, and updates the name in the layout', async () => {
    let sent: unknown;
    server.use(
      http.put('*/api/users/me', async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json({ ...testUser, ...(sent as object) });
      }),
    );
    const { user, details } = await openProfile();

    expect(details.getByLabelText('Name')).toHaveValue('Sam Saver');
    await user.clear(details.getByLabelText('Name'));
    await user.type(details.getByLabelText('Name'), 'Sam Spender');
    await user.clear(details.getByLabelText('Main currency'));
    await user.type(details.getByLabelText('Main currency'), 'thb');
    await user.click(details.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(details.getByRole('status')).toHaveTextContent('Saved.'));
    expect(sent).toEqual({ displayName: 'Sam Spender', baseCurrency: 'THB' });
    expect(screen.getAllByText('Sam Spender').length).toBeGreaterThan(0);

    await user.type(details.getByLabelText('Name'), '!');
    expect(details.getByRole('status')).toBeEmptyDOMElement();
  });

  it('puts API validation errors next to their inputs', async () => {
    server.use(
      http.put('*/api/users/me', () => problem(400, 'Invalid.', { baseCurrency: ['Unknown currency.'] })),
    );
    const { user, details } = await openProfile();

    await user.click(details.getByRole('button', { name: 'Save' }));

    await waitFor(() =>
      expect(details.getByLabelText('Main currency')).toHaveAccessibleDescription('Unknown currency.'),
    );
  });
});

describe('changing the password', () => {
  it('logs in again with the new password, because the change ends every session', async () => {
    const sent: unknown[] = [];
    server.use(
      http.put('*/api/users/me/password', async ({ request }) => {
        sent.push(await request.json());
        return new HttpResponse(null, { status: 204 });
      }),
      http.post('*/api/auth/login', async ({ request }) => {
        sent.push(await request.json());
        return HttpResponse.json(session('access-2'));
      }),
    );
    const { password, fillPassword } = await openProfile();

    await fillPassword('old-password', 'new-password');

    await waitFor(() => expect(password.getByRole('status')).toHaveTextContent('Password changed.'));
    expect(sent).toEqual([
      { currentPassword: 'old-password', newPassword: 'new-password' },
      { email: testUser.email, password: 'new-password' },
    ]);
    expect(tokenStore.get()).toBe('access-2');
    expect(password.getByLabelText('Current password')).toHaveValue('');
  });

  it('goes to the login page when the new session cannot be started', async () => {
    server.use(
      http.put('*/api/users/me/password', () => new HttpResponse(null, { status: 204 })),
      http.post('*/api/auth/login', () => problem(429, 'Slow down.')),
    );
    const { fillPassword } = await openProfile();

    await fillPassword('old-password', 'new-password');

    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument();
    expect(tokenStore.get()).toBeNull();
  });

  it('puts a wrong current password next to its input, and stays logged in', async () => {
    const login = vi.fn();
    server.use(
      http.put('*/api/users/me/password', () => problem(400, 'The current password is incorrect.')),
      http.post('*/api/auth/login', login),
    );
    const { password, fillPassword } = await openProfile();

    await fillPassword('wrong-password', 'new-password');

    await waitFor(() =>
      expect(password.getByLabelText('Current password')).toHaveAccessibleDescription(
        'The current password is incorrect.',
      ),
    );
    expect(login).not.toHaveBeenCalled();
  });

  it('catches a mistyped or unchanged new password before sending anything', async () => {
    const change = vi.fn();
    server.use(http.put('*/api/users/me/password', change));
    const { user, password, fillPassword } = await openProfile();

    await fillPassword('old-password', 'new-password', 'new-pasword');
    expect(await password.findByText('The two passwords are not the same.')).toBeInTheDocument();

    await user.clear(password.getByLabelText('New password'));
    await user.type(password.getByLabelText('New password'), 'old-password');
    expect(
      await password.findByText('The new password must be different from the current one.'),
    ).toBeInTheDocument();
    expect(change).not.toHaveBeenCalled();
  });
});
