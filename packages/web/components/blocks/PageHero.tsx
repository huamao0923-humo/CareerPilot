import * as React from 'react';
import { cn } from '@/lib/utils';
import { Container } from './Container';
import { MeshGradient } from './MeshGradient';
import { OrbitBackground } from '@/components/brand/OrbitBackground';

interface PageHeroProps {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
  bottomSlot?: React.ReactNode;
  variant?: 'home' | 'inner' | 'plain';
  tone?: 'light' | 'dark';
  className?: string;
}

export function PageHero({
  eyebrow,
  title,
  subtitle,
  actions,
  bottomSlot,
  variant = 'inner',
  tone = 'light',
  className,
}: PageHeroProps) {
  const isDark = tone === 'dark';

  return (
    <section
      className={cn(
        'relative overflow-hidden border-b',
        isDark ? 'border-white/10 bg-brand-deep-navy text-white' : 'border-border/50',
        variant === 'home' && 'pt-20 pb-32 md:pt-28 md:pb-40',
        variant === 'inner' && 'pt-14 pb-16 md:pt-20 md:pb-20',
        variant === 'plain' && 'pt-12 pb-10',
        className
      )}
    >
      {variant !== 'plain' && (
        <MeshGradient
          tone={isDark ? 'dark' : 'light'}
          intensity={variant === 'home' ? 'normal' : 'subtle'}
        />
      )}

      {/* dark hero 加上軌道裝飾 */}
      {isDark && variant === 'home' && (
        <>
          <OrbitBackground
            tone="dark"
            className="-right-40 -top-20 h-200 w-200 opacity-80"
          />
          <OrbitBackground
            tone="dark"
            className="-left-60 -bottom-40 h-175 w-175 opacity-40 rotate-180"
          />
        </>
      )}
      {isDark && variant === 'inner' && (
        <>
          <OrbitBackground
            tone="dark"
            className="-right-24 -top-16 h-150 w-150 opacity-50"
          />
          <OrbitBackground
            tone="dark"
            className="-left-40 -bottom-24 h-120 w-120 opacity-25 rotate-180"
          />
        </>
      )}

      <Container className="relative z-10">
        <div className="mx-auto max-w-3xl text-center">
          {eyebrow && (
            <div
              className={cn(
                'mb-6 inline-flex items-center justify-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] backdrop-blur',
                isDark
                  ? 'border border-white/20 bg-white/10 text-white/90 shadow-glow-sky'
                  : 'border border-border/60 bg-card/80 text-foreground/70 shadow-sm'
              )}
            >
              {eyebrow}
            </div>
          )}

          <h1
            className={cn(
              'font-extrabold tracking-tight',
              isDark ? 'text-white' : 'text-foreground',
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
                'mx-auto mt-6 leading-relaxed font-medium',
                isDark ? 'text-white/80' : 'text-muted-foreground',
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
