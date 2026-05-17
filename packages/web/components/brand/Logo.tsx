import { cn } from '@/lib/utils';
import { ShieldCompass } from './icons';

type LogoProps = {
  size?: number;
  dark?: boolean;
  sub?: boolean;
  compact?: boolean;
  className?: string;
  /** 沿用舊 API：variant 'white' 等同於 dark=true */
  variant?: 'default' | 'white' | 'mono';
  /** 沿用舊 API：withWordmark=false 時隱藏字標 */
  withWordmark?: boolean;
};

export function Logo({
  size = 36,
  dark,
  sub = true,
  compact = false,
  className,
  variant,
  withWordmark = true,
}: LogoProps) {
  const isDark = dark ?? variant === 'white';
  const showWordmark = withWordmark;

  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <ShieldCompass size={size} />
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              'font-extrabold tracking-tight',
              isDark ? 'text-white' : 'text-navy-950',
            )}
            style={{ fontSize: compact ? 16 : 18, letterSpacing: '-0.01em' }}
          >
            Career Scope
          </span>
          {sub && (
            <span
              className={cn(
                'font-tc font-medium mt-1',
                isDark ? 'text-white/70' : 'text-navy-950/60',
              )}
              style={{ fontSize: compact ? 10 : 11, letterSpacing: '0.18em' }}
            >
              職 涯 系 統
            </span>
          )}
        </span>
      )}
    </span>
  );
}

export default Logo;
