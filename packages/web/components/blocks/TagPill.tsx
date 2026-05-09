import * as React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

type Tone = 'primary' | 'coral' | 'emerald' | 'amber' | 'sky' | 'violet' | 'neutral';

const toneClasses: Record<Tone, string> = {
  primary: 'hover:bg-primary hover:text-primary-foreground hover:border-primary',
  coral: 'hover:bg-coral hover:text-coral-foreground hover:border-coral',
  emerald: 'hover:bg-emerald-brand hover:text-emerald-brand-foreground hover:border-emerald-brand',
  amber: 'hover:bg-amber-brand hover:text-amber-brand-foreground hover:border-amber-brand',
  sky: 'hover:bg-sky-brand hover:text-sky-brand-foreground hover:border-sky-brand',
  violet: 'hover:bg-violet-brand hover:text-violet-brand-foreground hover:border-violet-brand',
  neutral: 'hover:bg-foreground hover:text-background hover:border-foreground',
};

interface TagPillProps {
  href?: string;
  tone?: Tone;
  size?: 'sm' | 'md';
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export function TagPill({ href, tone = 'primary', size = 'md', children, className, onClick }: TagPillProps) {
  const cls = cn(
    'inline-flex items-center gap-1.5 rounded-full border border-border bg-card font-bold text-foreground/80 transition-all hover:-translate-y-0.5 hover:shadow-sm',
    size === 'md' ? 'px-4 py-2 text-sm' : 'px-3 py-1 text-xs',
    toneClasses[tone],
    className
  );

  if (href) {
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={cls}>
      {children}
    </button>
  );
}
