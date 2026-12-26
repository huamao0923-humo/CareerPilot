import * as React from 'react';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

/** 只用在「查得到、但沒有資料」；讀取失敗請讓錯誤往上拋。 */
export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'empty-view flex flex-col items-center gap-2 rounded-[var(--radius-lg)] border bg-card px-6 py-14 text-center',
        className
      )}
    >
      {icon && (
        <span aria-hidden className="mb-2 flex size-14 items-center justify-center rounded-[var(--radius-md)] bg-accent text-accent-foreground [&_svg]:size-6">
          {icon}
        </span>
      )}
      <p className="font-semibold">{title}</p>
      {description && (
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground">{description}</p>
      )}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
