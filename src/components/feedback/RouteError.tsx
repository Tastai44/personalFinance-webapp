import { CloudOff } from 'lucide-react';

import { Button } from '@/components/ui/button';

/**
 * Shown when a page crashes or its code cannot be downloaded: the connection dropped, or a new
 * version was deployed and the old files are gone. Reloading fixes both.
 */
export function RouteError() {
  return (
    <div className="grid min-h-[60dvh] place-items-center p-6 text-center" role="alert">
      <div className="max-w-sm">
        <CloudOff className="text-muted-foreground mx-auto size-10" aria-hidden />
        <h1 className="mt-4 text-xl font-semibold">This page could not be opened</h1>
        <p className="text-muted-foreground mt-2 text-sm">
          The app may have been updated, or your connection dropped. Reloading usually helps.
        </p>
        <Button className="mt-6" onClick={() => globalThis.location.reload()}>
          Reload
        </Button>
      </div>
    </div>
  );
}
