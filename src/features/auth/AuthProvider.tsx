import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

import { refreshSession } from '@/services/api/session';
import { onSessionEnded } from '@/services/api/tokenStore';
import type { UserResponse } from '@/services/api/types';

import * as authApi from './api/auth';
import { AuthContext, type AuthContextValue, type AuthStatus } from './AuthContext';

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [user, setUser] = useState<UserResponse | null>(null);
  const [attempt, setAttempt] = useState(0);

  // On start-up, the refresh token cookie (if any) restores the session without asking for a password.
  useEffect(() => {
    let cancelled = false;
    refreshSession()
      .then((session) => {
        if (cancelled) return;
        setUser(session?.user ?? null);
        setStatus(session ? 'authenticated' : 'anonymous');
      })
      .catch(() => {
        if (!cancelled) setStatus('unavailable');
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const endSession = useCallback(() => {
    queryClient.clear(); // the next user must never see this user's cached data
    setUser(null);
    setStatus('anonymous');
  }, [queryClient]);

  useEffect(() => onSessionEnded(endSession), [endSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      login: async (values) => {
        const session = await authApi.login(values);
        queryClient.clear();
        setUser(session.user);
        setStatus('authenticated');
      },
      register: async (values) => {
        const session = await authApi.register(values);
        queryClient.clear();
        setUser(session.user);
        setStatus('authenticated');
      },
      logout: async () => {
        try {
          await authApi.logout();
        } finally {
          endSession();
        }
      },
      setUser,
      retry: () => {
        setStatus('loading');
        setAttempt((n) => n + 1);
      },
    }),
    [status, user, queryClient, endSession],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
