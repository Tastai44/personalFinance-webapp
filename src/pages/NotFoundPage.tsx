import { Link } from 'react-router';

import { Button } from '@/components/ui/button';

export function NotFoundPage() {
  return (
    <div className="grid min-h-[60dvh] place-items-center text-center">
      <div>
        <p className="text-primary text-sm font-medium">404</p>
        <h1 className="mt-2 text-2xl font-semibold">Page not found</h1>
        <Button asChild className="mt-6">
          <Link to="/">Go to the dashboard</Link>
        </Button>
      </div>
    </div>
  );
}
