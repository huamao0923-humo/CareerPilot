import * as React from 'react';
import { cn } from '@/lib/utils';
import { IArrow, ISparkle } from './icons';

// ─── PrimaryBtn ───────────────────────────────────────────────
type PrimaryBtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  icon?: React.ReactNode;
  glow?: boolean;
  hideArrow?: boolean;
};

export const PrimaryBtn = React.forwardRef<HTMLButtonElement, PrimaryBtnProps>(
  ({ children, icon, glow = false, hideArrow = false, className, ...rest }, ref) => (
    <button
      ref={ref}
      {...rest}
      className={cn(
        'group inline-flex items-center gap-2 px-6 h-12 rounded-xl bg-career text-white font-semibold',
        'hover:bg-career-500 transition-all',
        glow ? 'shadow-glow' : 'shadow-lg shadow-career/30',
        className,
      )}
    >
      {icon}
      <span>{children}</span>
      {!hideArrow && (
        <span className="opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition">
          <IArrow size={16} />
        </span>
      )}
    </button>
  ),
);
PrimaryBtn.displayName = 'PrimaryBtn';

// ─── GhostBtn ─────────────────────────────────────────────────
type GhostBtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  icon?: React.ReactNode;
  dark?: boolean;
};

export const GhostBtn = React.forwardRef<HTMLButtonElement, GhostBtnProps>(
  ({ children, icon, dark = true, className, ...rest }, ref) => (
    <button
      ref={ref}
      {...rest}
      className={cn(
        'inline-flex items-center gap-2 px-6 h-12 rounded-xl border-2 font-semibold transition',
        dark
          ? 'border-white/80 text-white hover:bg-white hover:text-navy-950'
          : 'border-navy-950/15 text-navy-950 hover:bg-navy-950 hover:text-white',
        className,
      )}
    >
      {icon}
      <span>{children}</span>
    </button>
  ),
);
GhostBtn.displayName = 'GhostBtn';

// ─── Eyebrow（hero 上方的玻璃 pill） ──────────────────────────
type EyebrowProps = {
  children: React.ReactNode;
  className?: string;
  icon?: React.ReactNode;
};

export const Eyebrow = ({ children, className, icon }: EyebrowProps) => (
  <div
    className={cn(
      'inline-flex items-center gap-2 px-4 h-9 rounded-full glass-strong text-white/90 text-[13px] font-medium tracking-wide',
      className,
    )}
  >
    {icon ?? <ISparkle size={14} className="text-sky2-300" />}
    {children}
  </div>
);

// ─── SectionLabel（EN kicker + TC title + sub） ──────────────
type SectionLabelProps = {
  kicker: string;
  title: React.ReactNode;
  sub?: React.ReactNode;
  align?: 'left' | 'center';
  tone?: 'light' | 'dark';
  className?: string;
};

export const SectionLabel = ({
  kicker,
  title,
  sub,
  align = 'left',
  tone = 'light',
  className,
}: SectionLabelProps) => (
  <div className={cn('mb-8', align === 'center' && 'text-center', className)}>
    <div className={cn('flex items-center gap-2', align === 'center' && 'justify-center')}>
      <span
        className={cn(
          'font-mono text-[11px] tracking-[0.22em]',
          tone === 'light' ? 'text-career' : 'text-sky2-300',
        )}
      >
        {kicker}
      </span>
    </div>
    <h2
      className={cn(
        'mt-2 font-extrabold tracking-tight font-tc',
        tone === 'light' ? 'text-navy-950' : 'text-white',
      )}
      style={{ fontSize: 36, letterSpacing: '-0.02em' }}
    >
      {title}
    </h2>
    {sub && (
      <p
        className={cn(
          'mt-2 text-[15px] font-tc',
          tone === 'light' ? 'text-navy-950/60' : 'text-white/70',
        )}
      >
        {sub}
      </p>
    )}
  </div>
);
