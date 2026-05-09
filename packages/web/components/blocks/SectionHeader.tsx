import * as React from 'react';
import { cn } from '@/lib/utils';

interface SectionHeaderProps {
  icon?: React.ReactNode;
  eyebrow?: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
  align?: 'left' | 'center';
  className?: string;
}

export function SectionHeader({
  icon,
  eyebrow,
  title,
  subtitle,
  action,
  align = 'left',
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        'mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between',
        align === 'center' && 'text-center md:flex-col md:items-center',
        className
      )}
    >
      <div className={cn('flex flex-col gap-2', align === 'center' && 'items-center')}>
        {eyebrow && (
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
            {eyebrow}
          </span>
        )}
        <h2 className="flex items-center gap-2.5 text-2xl md:text-3xl font-extrabold tracking-tight text-foreground leading-tight">
          {icon && <span className="text-primary [&_svg]:size-7">{icon}</span>}
          {title}
        </h2>
        {subtitle && (
          <p className="text-sm md:text-base text-muted-foreground font-medium">{subtitle}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
