import { API_BASE_URL } from '@/config/env';

import { ApiError } from './errors';
import { tokenStore } from './tokenStore';
import type { AuthResponse } from './types';

let inFlight: Promise<AuthResponse | null> | null = null;

/**
 * Exchanges the refresh token cookie for a new access token. Resolves to null when there is no
 * valid session (the user must log in); throws only when the server cannot be reached or fails.
 *
 * Each refresh token works once, and the API treats a reused one as theft and ends every session.
 * So refreshes never overlap: calls in this tab share one request, and the Web Locks API makes
 * other tabs wait, so each tab sends the cookie its predecessor just received.
 */
export function refreshSession(): Promise<AuthResponse | null> {
  inFlight ??= withCrossTabLock(requestRefresh).finally(() => {
    inFlight = null;
  });
  return inFlight;
}

async function requestRefresh(): Promise<AuthResponse | null> {
  const response = await globalThis.fetch(`${apiOrigin()}/api/auth/refresh`, {
    method: 'POST',
    credentials: 'include',
  });

  if (response.ok) {
    const session = (await response.json()) as AuthResponse;
    tokenStore.set(session.accessToken);
    return session;
  }

  if (response.status === 401) {
    tokenStore.clear();
    return null;
  }

  throw await ApiError.fromResponse(response);
}

function withCrossTabLock<T>(task: () => Promise<T>): Promise<T> {
  const locks = globalThis.navigator?.locks;
  return locks ? locks.request('personal-finance-refresh', task) : task();
}

/** Absolute API origin. Requests need absolute URLs outside the browser (tests). */
export function apiOrigin() {
  return API_BASE_URL || globalThis.location.origin;
}
