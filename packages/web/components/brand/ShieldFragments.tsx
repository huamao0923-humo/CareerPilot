import { cn } from '@/lib/utils';

type ShieldFragmentsProps = {
  className?: string;
  tone?: 'light' | 'dark';
};

export function ShieldFragments({ className, tone = 'dark' }: ShieldFragmentsProps) {
  const base = tone === 'dark' ? '#67D6FF' : '#0034AF';

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 320 240"
      className={cn('pointer-events-none absolute', className)}
      fill="none"
    >
      <defs>
        <linearGradient id="shield-frag-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={base} stopOpacity="0.25" />
          <stop offset="100%" stopColor={base} stopOpacity="0.05" />
        </linearGradient>
        <linearGradient id="shield-frag-b" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={base} stopOpacity="0.18" />
          <stop offset="100%" stopColor={base} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      {/* 三片切片，模擬盾牌斜面堆疊 */}
      <polygon points="20,20 200,40 180,180 0,150" fill="url(#shield-frag-a)" />
      <polygon
        points="120,10 300,50 280,210 100,180"
        fill="url(#shield-frag-b)"
        transform="translate(-10 10)"
      />
      <polygon points="80,60 240,90 220,200 60,170" fill="url(#shield-frag-a)" opacity="0.7" />
    </svg>
  );
}

export default ShieldFragments;
