import { LogOut } from 'lucide-react';
import { NavLink, Outlet, ScrollRestoration } from 'react-router';

import { Button } from '@/components/ui/button';
import { APP_NAME } from '@/config/app';
import { useAuth } from '@/features/auth/AuthContext';
import { cn } from '@/lib/utils';

import { bottomBarItems, sidebarItems, type NavItem } from './navItems';

export function AppLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[15rem_1fr]">
      {/* Desktop: sidebar */}
      <aside className="bg-card sticky top-0 hidden h-dvh flex-col border-r md:flex">
        <div className="text-primary px-6 py-5 text-lg font-semibold">{APP_NAME}</div>
        <nav aria-label="Main" className="flex-1 space-y-1 px-3">
          {sidebarItems.map((item) => (
            <SidebarLink key={item.to} item={item} />
          ))}
        </nav>
        <div className="border-t p-4">
          <p className="truncate text-sm font-medium">{user?.displayName}</p>
          <p className="text-muted-foreground truncate text-xs">{user?.email}</p>
          <Button variant="outline" size="sm" className="mt-3 w-full" onClick={() => void logout()}>
            <LogOut aria-hidden /> Log out
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        {/* Phone: top bar */}
        <header className="bg-card/95 sticky top-0 z-10 flex items-center justify-between border-b px-4 py-3 backdrop-blur md:hidden">
          <span className="text-primary font-semibold">{APP_NAME}</span>
          <span className="text-muted-foreground truncate text-sm">{user?.displayName}</span>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 pb-24 md:p-8">
          <Outlet />
          {/* A new page starts at the top; Back returns to where it was. */}
          <ScrollRestoration />
        </main>
      </div>

      {/* Phone: bottom bar */}
      <nav
        aria-label="Main"
        className="bg-card fixed inset-x-0 bottom-0 z-10 grid grid-cols-5 border-t pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {bottomBarItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center gap-1 py-2 text-xs',
                isActive ? 'text-primary' : 'text-muted-foreground',
              )
            }
          >
            <Icon className="size-5" aria-hidden />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

function SidebarLink({ item: { to, label, icon: Icon } }: { item: NavItem }) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
          isActive ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:bg-muted',
        )
      }
    >
      <Icon className="size-4" aria-hidden />
      {label}
    </NavLink>
  );
}
