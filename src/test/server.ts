import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';

import type { AuthResponse } from '@/services/api/types';

export const testUser = {
  id: '6f1d2c3b-0000-4000-8000-000000000001',
  email: 'sam@example.com',
  displayName: 'Sam Saver',
  baseCurrency: 'AUD',
  createdAt: '2026-01-01T00:00:00Z',
};

export function session(accessToken = 'access-1'): AuthResponse {
  return { accessToken, accessTokenExpiresAt: '2030-01-01T00:00:00Z', user: testUser };
}

export const problem = (status: number, detail: string, errors?: Record<string, string[]>) =>
  HttpResponse.json(
    { title: 'Error', status, detail, ...(errors && { errors }) },
    { status, headers: { 'Content-Type': 'application/problem+json' } },
  );

/** Default: no session cookie, so the app starts logged out, and no data. Tests override what they need. */
export const server = setupServer(
  http.post('*/api/auth/refresh', () => problem(401, 'The refresh token is invalid or has expired.')),
  http.get('*/api/categories', () => HttpResponse.json([])),
  http.get('*/api/transactions', () =>
    HttpResponse.json({ items: [], page: 1, pageSize: 20, totalCount: 0 }),
  ),
  http.get('*/api/reports/account-balances', () => HttpResponse.json({ totals: [], accounts: [] })),
  http.get('*/api/reports/budget-performance', () => HttpResponse.json({ totals: [], budgets: [] })),
  http.get('*/api/reports/:name', () => HttpResponse.json({ currencies: [] })),
  http.post('*/api/auth/logout', () => new HttpResponse(null, { status: 204 })),
);
