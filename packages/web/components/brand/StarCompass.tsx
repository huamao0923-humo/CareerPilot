import { cn } from '@/lib/utils';

type StarCompassProps = {
  size?: number;
  className?: string;
  tone?: 'light' | 'dark';
  animated?: boolean;
};

export function StarCompass({ size = 80, className, tone = 'dark', animated = false }: StarCompassProps) {
  const fill = tone === 'dark' ? '#FFFFFF' : '#0034AF';
  const halo = tone === 'dark' ? '#67D6FF' : '#2D84FF';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
      className={cn(animated && 'animate-twinkle', className)}
    >
      <defs>
        <radialGradient id="star-compass-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={halo} stopOpacity="0.6" />
          <stop offset="100%" stopColor={halo} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="48" fill="url(#star-compass-halo)" />
      <path
        d="M50 12 L54 46 L86 50 L54 54 L50 86 L46 54 L14 50 L46 46 Z"
        fill={fill}
      />
      <circle cx="50" cy="50" r="2" fill={halo} />
    </svg>
  );
}

export default StarCompass;
