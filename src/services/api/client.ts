import createClient from 'openapi-fetch';

import type { paths } from './schema';
import { apiOrigin, refreshSession } from './session';
import { notifySessionEnded, tokenStore } from './tokenStore';

/**
 * Typed API client: paths, parameters and bodies are checked against the API's OpenAPI document.
 *   const { data, error } = await api.GET('/api/accounts/{id}', { params: { path: { id } } });
 */
export const api = createClient<paths>({
  baseUrl: apiOrigin(),
  credentials: 'include',
  fetch: authFetch,
});

/**
 * Adds the access token. On a 401 it refreshes the session once and retries the request;
 * if the session cannot be renewed, it tells the app the user is logged out.
 */
export async function authFetch(request: Request): Promise<Response> {
  const retry = request.clone();
  const response = await globalThis.fetch(withAccessToken(request));

  if (response.status !== 401 || new URL(request.url).pathname.startsWith('/api/auth/')) {
    return response;
  }

  let session;
  try {
    session = await refreshSession();
  } catch {
    // Server unreachable or failing: not a reason to log the user out. Report the 401 as it is.
    return response;
  }

  if (!session) {
    notifySessionEnded();
    return response;
  }

  return globalThis.fetch(withAccessToken(retry));
}

function withAccessToken(request: Request): Request {
  const token = tokenStore.get();
  if (token) request.headers.set('Authorization', `Bearer ${token}`);
  return request;
}
