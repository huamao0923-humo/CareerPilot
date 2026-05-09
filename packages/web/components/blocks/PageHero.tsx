import * as React from 'react';
import { cn } from '@/lib/utils';
import { Container } from './Container';
import { MeshGradient } from './MeshGradient';

interface PageHeroProps {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
  bottomSlot?: React.ReactNode;
  variant?: 'home' | 'inner' | 'plain';
  className?: string;
}

export function PageHero({
  eyebrow,
  title,
  subtitle,
  actions,
  bottomSlot,
  variant = 'inner',
  className,
}: PageHeroProps) {
  return (
    <section
      className={cn(
        'relative overflow-hidden border-b border-border/50',
        variant === 'home' && 'pt-20 pb-32 md:pt-28 md:pb-40',
        variant === 'inner' && 'pt-14 pb-16 md:pt-20 md:pb-20',
        variant === 'plain' && 'pt-12 pb-10',
        className
      )}
    >
      {variant !== 'plain' && <MeshGradient intensity={variant === 'home' ? 'normal' : 'subtle'} />}

      <Container className="relative z-10">
        <div className="mx-auto max-w-3xl text-center">
          {eyebrow && (
            <div className="mb-6 inline-flex items-center justify-center gap-2 rounded-full border border-border/60 bg-card/80 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-foreground/70 shadow-sm backdrop-blur">
              {eyebrow}
            </div>
          )}

          <h1
            className={cn(
              'font-extrabold tracking-tight text-foreground',
              variant === 'home'
                ? 'text-4xl md:text-6xl lg:text-7xl leading-[1.05]'
                : 'text-3xl md:text-5xl leading-tight'
            )}
          >
            {title}
          </h1>

          {subtitle && (
            <p
              className={cn(
                'mx-auto mt-6 text-muted-foreground leading-relaxed font-medium',
                variant === 'home' ? 'max-w-2xl text-lg md:text-xl' : 'max-w-xl text-base md:text-lg'
              )}
            >
              {subtitle}
            </p>
          )}

          {actions && (
            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              {actions}
            </div>
          )}
        </div>

        {bottomSlot && <div className="relative z-20 mt-10">{bottomSlot}</div>}
      </Container>
    </section>
  );
}
