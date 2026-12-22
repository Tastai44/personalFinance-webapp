import {
  ArrowLeftRight,
  ChartPie,
  Ellipsis,
  LayoutDashboard,
  PiggyBank,
  Tags,
  UserRound,
  Wallet,
  type LucideIcon,
} from 'lucide-react';

export type NavItem = { to: string; label: string; icon: LucideIcon };

export const dashboard: NavItem = { to: '/', label: 'Dashboard', icon: LayoutDashboard };
export const transactions: NavItem = { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight };
export const budgets: NavItem = { to: '/budgets', label: 'Budgets', icon: PiggyBank };
export const reports: NavItem = { to: '/reports', label: 'Reports', icon: ChartPie };
export const accounts: NavItem = { to: '/accounts', label: 'Accounts', icon: Wallet };
export const categories: NavItem = { to: '/categories', label: 'Categories', icon: Tags };
export const profile: NavItem = { to: '/profile', label: 'Profile', icon: UserRound };
export const more: NavItem = { to: '/more', label: 'More', icon: Ellipsis };

/** Desktop sidebar: everything. */
export const sidebarItems = [dashboard, transactions, budgets, reports, accounts, categories, profile];

/** Phone bottom bar: five thumb-sized targets; the rest live under More. */
export const bottomBarItems = [dashboard, transactions, budgets, reports, more];

/** The More page on phones. */
export const moreItems = [accounts, categories, profile];
