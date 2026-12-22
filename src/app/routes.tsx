import type { RouteObject } from 'react-router';

import { ComingSoon } from '@/components/feedback/ComingSoon';
import { AppLayout } from '@/components/layout/AppLayout';
import { AccountsPage } from '@/features/accounts/pages/AccountsPage';
import { GuestOnly, RequireAuth } from '@/features/auth/guards';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { RegisterPage } from '@/features/auth/pages/RegisterPage';
import { CategoriesPage } from '@/features/categories/pages/CategoriesPage';
import { MorePage } from '@/pages/MorePage';
import { NotFoundPage } from '@/pages/NotFoundPage';

export const routes: RouteObject[] = [
  {
    element: <GuestOnly />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
    ],
  },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <ComingSoon title="Dashboard" phase={5} /> },
          { path: 'transactions', element: <ComingSoon title="Transactions" phase={3} /> },
          { path: 'budgets', element: <ComingSoon title="Budgets" phase={4} /> },
          { path: 'reports', element: <ComingSoon title="Reports" phase={5} /> },
          { path: 'accounts', element: <AccountsPage /> },
          { path: 'categories', element: <CategoriesPage /> },
          { path: 'profile', element: <ComingSoon title="Profile" phase={2} /> },
          { path: 'more', element: <MorePage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
];
