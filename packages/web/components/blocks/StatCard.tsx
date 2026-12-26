import * as React from 'react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  label: React.ReactNode;
  value: React.ReactNode;
  hint?: React.ReactNode;
  className?: string;
}

/** 網友投稿等一般數字；政府資料請用 OfficialDataCard，才會帶來源與年度。 */
export function StatCard({ label, value, hint, className }: StatCardProps) {
  return (
    <div className={cn('data-panel relative rounded-[var(--radius-lg)] border bg-card p-5 before:absolute before:inset-y-5 before:left-0 before:w-1 before:rounded-r-full before:bg-hall', className)}>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-extrabold tracking-tight tabular-nums text-heading">{value}</p>
      {hint && <p className="mt-1.5 text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
}
