import { Construction } from 'lucide-react';

import { PageHeader } from '@/components/layout/PageHeader';

/** Placeholder for a page that a later phase builds. */
export function ComingSoon({ title, phase }: { title: string; phase: number }) {
  return (
    <>
      <PageHeader title={title} />
      <div className="text-muted-foreground rounded-lg border border-dashed p-10 text-center">
        <Construction className="mx-auto size-8" aria-hidden />
        <p className="mt-3 text-sm">This page arrives in phase {phase}.</p>
      </div>
    </>
  );
}
