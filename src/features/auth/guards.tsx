import { Navigate, Outlet, useLocation } from 'react-router';

import { FullPageLoader } from '@/components/feedback/FullPageLoader';
import { ServerUnavailable } from '@/components/feedback/ServerUnavailable';

import { useAuth } from './AuthContext';

type FromState = { from?: string } | null;

/** Pages for logged-in users. Others go to the login page, and come back here afterwards. */
export function RequireAuth() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <FullPageLoader />;
  if (status === 'unavailable') return <ServerUnavailable />;
  if (status === 'anonymous') {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  return <Outlet />;
}

/** Login and register: a logged-in user has no business there. */
export function GuestOnly() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <FullPageLoader />;
  if (status === 'authenticated') {
    return <Navigate to={(location.state as FromState)?.from ?? '/'} replace />;
  }
  return <Outlet />;
}
