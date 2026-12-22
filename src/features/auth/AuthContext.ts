import { createContext, useContext } from 'react';

import type { Schema, UserResponse } from '@/services/api/types';

export type AuthStatus = 'loading' | 'authenticated' | 'anonymous' | 'unavailable';

export type AuthContextValue = {
  status: AuthStatus;
  user: UserResponse | null;
  login: (values: Schema<'LoginRequest'>) => Promise<void>;
  register: (values: Schema<'RegisterRequest'>) => Promise<void>;
  logout: () => Promise<void>;
  /** Keeps the header and others in step after the profile changes. */
  setUser: (user: UserResponse) => void;
  /** Tries again to restore the session after the server was unreachable. */
  retry: () => void;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>.');
  return context;
}
