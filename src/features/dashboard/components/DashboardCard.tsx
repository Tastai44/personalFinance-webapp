import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

import { LoadError } from '@/components/feedback/LoadError';
import { Loading } from '@/components/feedback/Loading';
import { Card } from '@/components/ui/card';

type DashboardCardProps<T> = {
  title: string;
  link: { to: string; label: string };
  query: UseQueryResult<T>;
  children: (data: T) => ReactNode;
};

/** A part of the dashboard that loads and fails on its own, so one problem does not hide the rest. */
export function DashboardCard<T>({ title, link, query, children }: DashboardCardProps<T>) {
  return (
    <Card className="p-5">
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <h2 className="font-semibold">{title}</h2>
        <Link to={link.to} className="text-primary shrink-0 text-sm font-medium hover:underline">
          {link.label}
        </Link>
      </div>
      {query.data !== undefined ? (
        children(query.data)
      ) : query.isError ? (
        <LoadError error={query.error} onRetry={() => void query.refetch()} />
      ) : (
        <Loading />
      )}
    </Card>
  );
}
