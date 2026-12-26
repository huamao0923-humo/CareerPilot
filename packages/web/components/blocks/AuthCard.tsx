import * as React from 'react';

interface AuthCardProps {
  title: string;
  description?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function AuthCard({ title, description, children, footer }: AuthCardProps) {
  return (
    <div className="mx-auto w-full max-w-md">
      <div className="account-card rounded-[var(--radius-lg)] border bg-card p-6 shadow-lift md:p-8">
        <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
        {description && (
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
        )}
        <div className="mt-6">{children}</div>
        {footer && (
          <div className="mt-6 border-t pt-5 text-center text-sm text-muted-foreground">{footer}</div>
        )}
      </div>
    </div>
  );
}
