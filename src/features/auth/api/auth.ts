import { api } from '@/services/api/client';
import { unwrap } from '@/services/api/errors';
import { tokenStore } from '@/services/api/tokenStore';
import type { AuthResponse, Schema } from '@/services/api/types';

export async function login(body: Schema<'LoginRequest'>): Promise<AuthResponse> {
  const session = unwrap(await api.POST('/api/auth/login', { body }));
  tokenStore.set(session.accessToken);
  return session;
}

export async function register(body: Schema<'RegisterRequest'>): Promise<AuthResponse> {
  const session = unwrap(await api.POST('/api/auth/register', { body }));
  tokenStore.set(session.accessToken);
  return session;
}

/** Revokes the refresh token and deletes its cookie. The local session ends even if the call fails. */
export async function logout(): Promise<void> {
  try {
    await api.POST('/api/auth/logout');
  } finally {
    tokenStore.clear();
  }
}
