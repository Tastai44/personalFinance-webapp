import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { renderApp } from '@/test/renderApp';
import { problem, server, session } from '@/test/server';

describe('authentication', () => {
  it('sends a logged-out visitor to the login page and back afterwards', async () => {
    server.use(http.post('*/api/auth/login', () => HttpResponse.json(session())));
    const { router, user } = renderApp('/budgets');

    await screen.findByRole('heading', { name: 'Log in' });
    await user.type(screen.getByLabelText('Email'), 'sam@example.com');
    await user.type(screen.getByLabelText('Password'), 'correct-horse-battery');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    await screen.findByRole('heading', { name: 'Budgets' });
    expect(router.state.location.pathname).toBe('/budgets');
    expect(screen.getAllByText('Sam Saver').length).toBeGreaterThan(0);
  });

  it('restores the session from the refresh cookie without asking for a password', async () => {
    server.use(http.post('*/api/auth/refresh', () => HttpResponse.json(session())));
    renderApp('/');

    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
  });

  it('shows the API message for wrong credentials', async () => {
    server.use(http.post('*/api/auth/login', () => problem(401, 'Invalid email or password.')));
    const { user } = renderApp('/login');

    await user.type(await screen.findByLabelText('Email'), 'sam@example.com');
    await user.type(screen.getByLabelText('Password'), 'wrong');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password.');
  });

  it('checks the form before sending anything', async () => {
    const { user } = renderApp('/register');

    await user.click(await screen.findByRole('button', { name: 'Create account' }));

    expect(await screen.findByText('Enter your name.')).toBeInTheDocument();
    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument();
    expect(screen.getByText('Use at least 8 characters.')).toBeInTheDocument();
  });

  it('puts a taken email next to the email field', async () => {
    server.use(
      http.post('*/api/auth/register', () => problem(409, 'An account with this email already exists.')),
    );
    const { user } = renderApp('/register');

    await user.type(await screen.findByLabelText('Name'), 'Sam');
    await user.type(screen.getByLabelText('Email'), 'sam@example.com');
    await user.type(screen.getByLabelText('Password'), 'correct-horse-battery');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    const email = screen.getByLabelText('Email');
    await waitFor(() => expect(email).toHaveAttribute('aria-invalid', 'true'));
    expect(email).toHaveAccessibleDescription('An account with this email already exists.');
  });

  it('sends the currency in upper case when registering', async () => {
    let sent: unknown;
    server.use(
      http.post('*/api/auth/register', async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json(session(), { status: 201 });
      }),
    );
    const { user } = renderApp('/register');

    await user.type(await screen.findByLabelText('Name'), 'Sam');
    await user.type(screen.getByLabelText('Email'), 'sam@example.com');
    await user.type(screen.getByLabelText('Password'), 'correct-horse-battery');
    await user.clear(screen.getByLabelText('Main currency'));
    await user.type(screen.getByLabelText('Main currency'), 'thb');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    await screen.findByRole('heading', { name: 'Dashboard' });
    expect(sent).toMatchObject({ baseCurrency: 'THB', displayName: 'Sam' });
  });

  it('logs out and returns to the login page', async () => {
    server.use(http.post('*/api/auth/refresh', () => HttpResponse.json(session())));
    const { user } = renderApp('/');

    await screen.findByRole('heading', { name: 'Dashboard' });
    await user.click(screen.getAllByRole('button', { name: 'Log out' })[0]!);

    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument();
  });

  it('offers a retry when the server cannot be reached at start-up', async () => {
    let reachable = false;
    server.use(
      http.post('*/api/auth/refresh', () =>
        reachable ? HttpResponse.json(session()) : HttpResponse.error(),
      ),
    );
    const { user } = renderApp('/');

    await screen.findByRole('heading', { name: 'Cannot reach the server' });
    reachable = true;
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
  });
});
