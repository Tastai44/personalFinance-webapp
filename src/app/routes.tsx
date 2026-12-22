import type { RouteObject } from 'react-router';

import { FullPageLoader } from '@/components/feedback/FullPageLoader';
import { RouteError } from '@/components/feedback/RouteError';
import { AppLayout } from '@/components/layout/AppLayout';
import { GuestOnly, RequireAuth } from '@/features/auth/guards';
import { MorePage } from '@/pages/MorePage';
import { NotFoundPage } from '@/pages/NotFoundPage';

// Pages with "lazy" are separate files, downloaded when first opened.
export const routes: RouteObject[] = [
  {
    element: <GuestOnly />,
    HydrateFallback: FullPageLoader,
    ErrorBoundary: RouteError,
    children: [
      {
        path: '/login',
        lazy: async () => ({ Component: (await import('@/features/auth/pages/LoginPage')).LoginPage }),
      },
      {
        path: '/register',
        lazy: async () => ({ Component: (await import('@/features/auth/pages/RegisterPage')).RegisterPage }),
      },
    ],
  },
  {
    element: <RequireAuth />,
    HydrateFallback: FullPageLoader,
    ErrorBoundary: RouteError,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            // A second boundary, inside the layout: the menu stays usable when one page fails.
            ErrorBoundary: RouteError,
            children: [
              {
                index: true,
                lazy: async () => ({
                  Component: (await import('@/features/dashboard/pages/DashboardPage')).DashboardPage,
                }),
              },
              {
                path: 'transactions',
                lazy: async () => ({
                  Component: (await import('@/features/transactions/pages/TransactionsPage'))
                    .TransactionsPage,
                }),
              },
              {
                path: 'budgets',
                lazy: async () => ({
                  Component: (await import('@/features/budgets/pages/BudgetsPage')).BudgetsPage,
                }),
              },
              {
                path: 'reports',
                lazy: async () => ({
                  Component: (await import('@/features/reports/pages/ReportsPage')).ReportsPage,
                }),
              },
              {
                path: 'accounts',
                lazy: async () => ({
                  Component: (await import('@/features/accounts/pages/AccountsPage')).AccountsPage,
                }),
              },
              {
                path: 'categories',
                lazy: async () => ({
                  Component: (await import('@/features/categories/pages/CategoriesPage')).CategoriesPage,
                }),
              },
              {
                path: 'profile',
                lazy: async () => ({
                  Component: (await import('@/features/profile/pages/ProfilePage')).ProfilePage,
                }),
              },
              { path: 'more', element: <MorePage /> },
              { path: '*', element: <NotFoundPage /> },
            ],
          },
        ],
      },
    ],
  },
];
