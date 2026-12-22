import { CloudOff } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/AuthContext';

export function ServerUnavailable() {
  const { retry } = useAuth();
  return (
    <div className="grid min-h-dvh place-items-center p-6">
      <div className="max-w-sm text-center">
        <CloudOff className="text-muted-foreground mx-auto size-10" aria-hidden />
        <h1 className="mt-4 text-xl font-semibold">Cannot reach the server</h1>
        <p className="text-muted-foreground mt-2 text-sm">
          Check your connection. If it is fine, the service may be down for a moment.
        </p>
        <Button className="mt-6" onClick={retry}>
          Try again
        </Button>
      </div>
    </div>
  );
}
