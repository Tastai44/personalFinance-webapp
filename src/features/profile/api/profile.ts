import { api } from '@/services/api/client';
import { unwrap } from '@/services/api/errors';
import type { Schema, UserResponse } from '@/services/api/types';

export async function updateProfile(body: Schema<'UpdateProfileRequest'>): Promise<UserResponse> {
  return unwrap(await api.PUT('/api/users/me', { body }));
}

/** Ends every session, this one included: log in again right after. */
export async function changePassword(body: Schema<'ChangePasswordRequest'>): Promise<void> {
  unwrap(await api.PUT('/api/users/me/password', { body }));
}
