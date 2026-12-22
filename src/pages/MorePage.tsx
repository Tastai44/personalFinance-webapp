import { ChevronRight, LogOut } from 'lucide-react';
import { Link } from 'react-router';

import { PageHeader } from '@/components/layout/PageHeader';
import { moreItems } from '@/components/layout/navItems';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/AuthContext';

/** Phones only: the pages that do not fit in the bottom bar. */
export function MorePage() {
  const { logout } = useAuth();
  return (
    <>
      <PageHeader title="More" />
      <ul className="bg-card divide-y rounded-lg border">
        {moreItems.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <Link to={to} className="flex items-center gap-3 px-4 py-4 text-sm font-medium">
              <Icon className="text-muted-foreground size-5" aria-hidden />
              <span className="flex-1">{label}</span>
              <ChevronRight className="text-muted-foreground size-4" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      <Button variant="outline" className="mt-6 w-full" onClick={() => void logout()}>
        <LogOut aria-hidden /> Log out
      </Button>
    </>
  );
}
