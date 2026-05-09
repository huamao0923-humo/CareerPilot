import * as React from 'react';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  variant?: 'card' | 'plain';
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  variant = 'card',
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 px-6 py-16 text-center',
        variant === 'card' && 'rounded-[var(--radius-lg)] border border-dashed border-border bg-muted/40',
        className
      )}
    >
      {icon && (
        <div className="flex size-14 items-center justify-center rounded-full bg-card text-muted-foreground shadow-sm [&_svg]:size-7">
          {icon}
        </div>
      )}
      <p className="text-base font-bold text-foreground">{title}</p>
      {description && (
        <p className="max-w-md text-sm text-muted-foreground leading-relaxed">{description}</p>
      )}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
