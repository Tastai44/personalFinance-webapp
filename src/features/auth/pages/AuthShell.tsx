import type { ReactNode } from 'react';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { APP_NAME } from '@/config/app';

export function AuthShell({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <main className="bg-muted/40 grid min-h-dvh place-items-center p-4">
      <div className="w-full max-w-md">
        <p className="text-primary mb-6 text-center text-2xl font-semibold">{APP_NAME}</p>
        <Card>
          <CardHeader>
            <CardTitle>{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </CardHeader>
          <CardContent>{children}</CardContent>
        </Card>
        <p className="text-muted-foreground mt-6 text-center text-sm">{footer}</p>
      </div>
    </main>
  );
}
