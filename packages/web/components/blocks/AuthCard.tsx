import * as React from 'react';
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
        'relative overflow-hidden rounded-2xl border border-navy-950/8 bg-white p-7 shadow-lift md:p-9',
        className,
      )}
    >
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-navy-950 via-career to-sky2-400"
      />
      <h2 className="font-tc mb-1.5 text-2xl font-extrabold tracking-tight text-navy-950 md:text-3xl">
        {title}
      </h2>
      {description && (
        <p className="font-tc mb-6 text-sm leading-relaxed text-navy-950/60">{description}</p>
      )}
      {children}
      {footer && (
        <div className="font-tc mt-7 border-t border-navy-950/8 pt-5 text-center text-sm text-navy-950/60">
          {footer}
        </div>
      )}
    </div>
  );
}
