import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';

import { problem, server, session } from '@/test/server';

import { api } from './client';
import { onSessionEnded, tokenStore } from './tokenStore';

const meHandler = (validToken: string) =>
  http.get('*/api/users/me', ({ request }) =>
    request.headers.get('Authorization') === `Bearer ${validToken}`
      ? HttpResponse.json(session().user)
      : problem(401, 'Unauthorized'),
  );

describe('api client', () => {
  it('sends the access token from memory', async () => {
    tokenStore.set('access-1');
    server.use(meHandler('access-1'));

    const { data, response } = await api.GET('/api/users/me');

    expect(response.status).toBe(200);
    expect(data?.email).toBe('sam@example.com');
  });

  it('refreshes an expired token once and retries the request', async () => {
    tokenStore.set('expired');
    const refresh = vi.fn(() => HttpResponse.json(session('access-2')));
    server.use(meHandler('access-2'), http.post('*/api/auth/refresh', refresh));

    const { response } = await api.GET('/api/users/me');

    expect(response.status).toBe(200);
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(tokenStore.get()).toBe('access-2');
  });

  it('shares one refresh between requests that fail at the same time', async () => {
    tokenStore.set('expired');
    const refresh = vi.fn(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
      return HttpResponse.json(session('access-2'));
    });
    server.use(meHandler('access-2'), http.post('*/api/auth/refresh', refresh));

    const results = await Promise.all([1, 2, 3].map(() => api.GET('/api/users/me')));

    expect(results.map((r) => r.response.status)).toEqual([200, 200, 200]);
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it('ends the session when the refresh token no longer works', async () => {
    tokenStore.set('expired');
    const ended = vi.fn();
    const unsubscribe = onSessionEnded(ended);
    server.use(meHandler('never'));

    const { response } = await api.GET('/api/users/me');
    unsubscribe();

    expect(response.status).toBe(401);
    expect(ended).toHaveBeenCalledTimes(1);
    expect(tokenStore.get()).toBeNull();
  });

  it('keeps the session when the server cannot be reached during refresh', async () => {
    tokenStore.set('expired');
    const ended = vi.fn();
    const unsubscribe = onSessionEnded(ended);
    server.use(
      meHandler('never'),
      http.post('*/api/auth/refresh', () => HttpResponse.error()),
    );

    const { response } = await api.GET('/api/users/me');
    unsubscribe();

    expect(response.status).toBe(401);
    expect(ended).not.toHaveBeenCalled();
  });

  it('does not try to refresh when an auth endpoint itself returns 401', async () => {
    const refresh = vi.fn(() => HttpResponse.json(session()));
    server.use(
      http.post('*/api/auth/login', () => problem(401, 'Invalid email or password.')),
      http.post('*/api/auth/refresh', refresh),
    );

    await api.POST('/api/auth/login', { body: { email: 'a@b.co', password: 'x' } });

    expect(refresh).not.toHaveBeenCalled();
  });
});
