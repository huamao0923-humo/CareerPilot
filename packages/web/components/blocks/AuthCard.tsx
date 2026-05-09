import * as React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface AuthCardProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

export function AuthCard({ title, description, children, footer, className }: AuthCardProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-[var(--radius-xl)] border border-border/60 bg-card p-7 shadow-xl shadow-primary/5 md:p-9',
        className
      )}
    >
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-1 bg-gradient-cta"
      />
      <Link href="/" className="mb-6 inline-flex items-center gap-2">
        <span className="flex size-9 items-center justify-center rounded-[var(--radius)] bg-gradient-cta font-extrabold text-white shadow-glow-primary">
          職
        </span>
        <span className="text-base font-extrabold tracking-tight text-foreground">
          台灣職人攻略網
        </span>
      </Link>
      <h2 className="mb-1.5 text-2xl font-extrabold tracking-tight text-foreground md:text-3xl">
        {title}
      </h2>
      {description && (
        <p className="mb-6 text-sm leading-relaxed text-muted-foreground">{description}</p>
      )}
      {children}
      {footer && <div className="mt-7 border-t border-border/60 pt-5 text-center text-sm text-muted-foreground">{footer}</div>}
    </div>
  );
}
