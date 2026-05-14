import { cn } from '@/lib/utils';

type LogoVariant = 'default' | 'mono' | 'white';

type LogoProps = {
  size?: number;
  variant?: LogoVariant;
  withWordmark?: boolean;
  className?: string;
  wordmarkClassName?: string;
};

const SHIELD_PATH =
  'M32 4 L56 12 V30 C56 44 46 54 32 60 C18 54 8 44 8 30 V12 Z';

function ShieldMark({ size, variant }: { size: number; variant: LogoVariant }) {
  const gradientId = `cs-shield-${variant}`;
  const starGradientId = `cs-star-${variant}`;
  const isMono = variant === 'mono';
  const isWhite = variant === 'white';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <linearGradient id={gradientId} x1="8" y1="4" x2="56" y2="60" gradientUnits="userSpaceOnUse">
          {isMono ? (
            <>
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.9" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0.55" />
            </>
          ) : isWhite ? (
            <>
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.65" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#03286B" />
              <stop offset="60%" stopColor="#0034AF" />
              <stop offset="100%" stopColor="#0A4CD0" />
            </>
          )}
        </linearGradient>
        <linearGradient id={starGradientId} x1="20" y1="14" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          {isMono ? (
            <>
              <stop offset="0%" stopColor="currentColor" />
              <stop offset="100%" stopColor="currentColor" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#67D6FF" />
            </>
          )}
        </linearGradient>
        <filter id={`cs-glow-${variant}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* 盾牌主體 */}
      <path
        d={SHIELD_PATH}
        fill={`url(#${gradientId})`}
        stroke={isWhite ? '#FFFFFF' : isMono ? 'currentColor' : '#0A4CD0'}
        strokeOpacity={isMono ? 0.35 : 0.5}
        strokeWidth="1"
      />

      {/* 四芒星指引 — 縱橫拉長，營造星芒感 */}
      <g filter={`url(#cs-glow-${variant})`}>
        <path
          d="M32 14 L34.4 30 L48 32 L34.4 34 L32 50 L29.6 34 L16 32 L29.6 30 Z"
          fill={`url(#${starGradientId})`}
          opacity={isWhite ? 0.95 : 1}
        />
      </g>

      {/* 中心高光點 */}
      <circle cx="32" cy="32" r="1.6" fill={isWhite ? '#FFFFFF' : isMono ? 'currentColor' : '#FFFFFF'} />
    </svg>
  );
}

export function Logo({
  size = 36,
  variant = 'default',
  withWordmark = false,
  className,
  wordmarkClassName,
}: LogoProps) {
  const wordmarkColor =
    variant === 'white'
      ? 'text-white'
      : variant === 'mono'
        ? 'text-current'
        : 'text-foreground';

  const subColor =
    variant === 'white'
      ? 'text-white/75'
      : variant === 'mono'
        ? 'text-current opacity-70'
        : 'text-muted-foreground';

  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <ShieldMark size={size} variant={variant} />
      {withWordmark && (
        <span className={cn('flex flex-col leading-none', wordmarkClassName)}>
          <span className={cn('text-base font-extrabold tracking-tight md:text-lg', wordmarkColor)}>
            Career Scope
          </span>
          <span className={cn('mt-0.5 text-[10px] font-semibold tracking-[0.18em] md:text-xs', subColor)}>
            職涯系統
          </span>
        </span>
      )}
    </span>
  );
}

export default Logo;
