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
  heroStyle?: 'default' | 'constellation' | 'spotlight' | 'glass';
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
  heroStyle = 'default',
}: PageHeroProps) {
  const isDark = tone === 'dark';

  const getBackgroundStyle = () => {
    if (!isDark) return {};
    switch (heroStyle) {
      case 'constellation':
        return { background: 'var(--gradient-hero-constellation)' };
      case 'spotlight':
        return { background: 'var(--gradient-hero-spotlight)' };
      case 'glass':
        return { background: 'var(--gradient-hero-glass)' };
      default:
        return {};
    }
  };

  return (
    <section
      className={cn(
        'relative overflow-hidden border-b',
        isDark ? 'border-white/10 text-white' : 'border-border/50',
        !isDark && 'bg-white',
        isDark && heroStyle === 'default' && 'bg-brand-deep-navy',
        variant === 'home' && 'pt-20 pb-32 md:pt-28 md:pb-40',
        variant === 'inner' && 'pt-14 pb-16 md:pt-20 md:pb-20',
        variant === 'plain' && 'pt-12 pb-10',
        className
      )}
      style={getBackgroundStyle()}
    >
      {variant !== 'plain' && heroStyle === 'default' && (
        <MeshGradient
          tone={isDark ? 'dark' : 'light'}
          intensity={variant === 'home' ? 'normal' : 'subtle'}
        />
      )}

      {/* Option B: Constellation Grid 背景 */}
      {isDark && heroStyle === 'constellation' && (
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <svg
            className="absolute inset-0 w-full h-full opacity-30"
            viewBox="0 0 1000 600"
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              <filter id="constellation-glow">
                <feGaussianBlur stdDeviation="1" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {/* 星座連線 */}
            {[...Array(5)].map((_, i) => (
              <g key={i} opacity={0.6}>
                <circle cx={Math.random() * 1000} cy={Math.random() * 600} r="2" fill="#67D6FF" filter="url(#constellation-glow)" />
                <circle cx={Math.random() * 1000} cy={Math.random() * 600} r="2" fill="#2D84FF" filter="url(#constellation-glow)" />
              </g>
            ))}
            <polyline points="100,500 200,400 350,350 500,300 650,350 800,400 900,500" stroke="#2D84FF" strokeWidth="1" fill="none" opacity="0.4" />
          </svg>
        </div>
      )}

      {/* Option C: Spotlight Beam 背景 */}
      {isDark && heroStyle === 'spotlight' && (
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -left-1/2 -top-1/2 w-full h-full rounded-full opacity-40 animate-spotlight-glow"
            style={{
              background: 'radial-gradient(circle at 30% 20%, rgba(45, 132, 255, 0.3) 0%, transparent 60%)',
            }}
          />
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(80px circle at 20% 30%, rgba(103, 214, 255, 0.15) 0%, transparent 100%)',
            backgroundSize: '200px 200px',
            opacity: 0.5,
          }} />
        </div>
      )}

      {/* Option D: Glass Layers 背景 */}
      {isDark && heroStyle === 'glass' && (
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -inset-40 opacity-30 animate-glass-shift"
            style={{
              background: 'linear-gradient(135deg, rgba(103, 214, 255, 0.2) 0%, rgba(45, 132, 255, 0.1) 100%)',
            }}
          />
          <div className="absolute inset-0 opacity-20"
            style={{
              background: 'repeating-linear-gradient(90deg, transparent, transparent 50px, rgba(67, 160, 255, 0.1) 50px, rgba(67, 160, 255, 0.1) 100px)',
            }}
          />
        </div>
      )}

      {/* dark hero 加上軌道裝飾 — 只在 default style 時顯示 */}
      {isDark && heroStyle === 'default' && variant === 'home' && (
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
      {isDark && heroStyle === 'default' && variant === 'inner' && (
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
