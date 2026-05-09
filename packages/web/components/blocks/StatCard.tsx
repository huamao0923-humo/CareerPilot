import * as React from 'react';
import { cn } from '@/lib/utils';

type Tone = 'primary' | 'coral' | 'emerald' | 'amber' | 'sky' | 'violet' | 'neutral';

const toneClasses: Record<Tone, { dot: string; value: string }> = {
  primary: { dot: 'bg-primary', value: 'text-primary' },
  coral: { dot: 'bg-coral', value: 'text-coral' },
  emerald: { dot: 'bg-emerald-brand', value: 'text-emerald-brand' },
  amber: { dot: 'bg-amber-brand', value: 'text-amber-brand' },
  sky: { dot: 'bg-sky-brand', value: 'text-sky-brand' },
  violet: { dot: 'bg-violet-brand', value: 'text-violet-brand' },
  neutral: { dot: 'bg-foreground', value: 'text-foreground' },
};

interface StatCardProps {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon?: React.ReactNode;
  tone?: Tone;
  className?: string;
  variant?: 'card' | 'inline';
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = 'primary',
  variant = 'card',
  className,
}: StatCardProps) {
  const t = toneClasses[tone];

  if (variant === 'inline') {
    return (
      <div className={cn('flex items-center gap-3', className)}>
        {icon && (
          <div className={cn('flex size-10 items-center justify-center rounded-[var(--radius)] bg-card/80 backdrop-blur [&_svg]:size-5', t.value)}>
            {icon}
          </div>
        )}
        <div className="flex flex-col">
          <span className={cn('text-xl font-extrabold leading-none', t.value)}>{value}</span>
          <span className="mt-1 text-xs font-medium text-muted-foreground">{label}</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'relative flex flex-col gap-2 rounded-[var(--radius-lg)] border border-border/60 bg-card p-5 transition-shadow hover:shadow-md',
        className
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
        {icon && (
          <span className={cn('[&_svg]:size-5', t.value)}>{icon}</span>
        )}
      </div>
      <div className="flex items-baseline gap-2">
        <span className={cn('text-3xl font-extrabold leading-none tracking-tight', t.value)}>
          {value}
        </span>
      </div>
      {hint && <span className="text-xs font-medium text-muted-foreground">{hint}</span>}
      <span className={cn('absolute left-0 top-5 h-8 w-1 rounded-r', t.dot)} aria-hidden />
    </div>
  );
}
