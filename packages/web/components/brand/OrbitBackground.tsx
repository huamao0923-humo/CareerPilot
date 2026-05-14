import { cn } from '@/lib/utils';

type OrbitBackgroundProps = {
  className?: string;
  tone?: 'light' | 'dark';
};

export function OrbitBackground({ className, tone = 'dark' }: OrbitBackgroundProps) {
  const stroke = tone === 'dark' ? 'rgba(103, 214, 255, 0.55)' : 'rgba(0, 52, 175, 0.22)';
  const dot = tone === 'dark' ? '#67D6FF' : '#0034AF';
  const glow = tone === 'dark' ? '#67D6FF' : '#2D84FF';

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 800 800"
      className={cn('pointer-events-none absolute', className)}
      fill="none"
    >
      <defs>
        <filter id="orbit-dot-glow">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {/* 三層橢圓軌道 */}
      <ellipse cx="400" cy="400" rx="360" ry="120" stroke={stroke} strokeWidth="1.5" />
      <ellipse
        cx="400"
        cy="400"
        rx="280"
        ry="90"
        stroke={stroke}
        strokeWidth="1.2"
        transform="rotate(-18 400 400)"
        strokeOpacity="0.75"
      />
      <ellipse
        cx="400"
        cy="400"
        rx="200"
        ry="60"
        stroke={stroke}
        strokeWidth="1"
        transform="rotate(22 400 400)"
        strokeOpacity="0.55"
      />
      {/* 軌道節點（加 glow） */}
      <g filter="url(#orbit-dot-glow)">
        <circle cx="760" cy="400" r="5" fill={dot} />
        <circle cx="180" cy="350" r="4" fill={glow} opacity="0.8" />
        <circle cx="520" cy="470" r="4.5" fill={dot} opacity="0.9" />
        <circle cx="320" cy="445" r="3" fill={glow} opacity="0.7" />
        <circle cx="610" cy="320" r="3" fill={dot} opacity="0.65" />
      </g>
    </svg>
  );
}

export default OrbitBackground;
