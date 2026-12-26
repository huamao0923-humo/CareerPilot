import { useId } from 'react';
import { cn } from '@/lib/utils';

/**
 * 深藍頁首的背景：漸層、軌道與星芒。放在 relative 的區塊裡當第一個子元素，
 * 內容要加 relative z-20，搜尋下拉選單才不會被裁掉或被後面的卡片蓋住。
 */
export function BrandBackdrop({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn('hero-bg pointer-events-none absolute inset-0 overflow-hidden', className)}>
      <OrbitRings />
      <StarCompass className="absolute -right-32 top-1/2 size-[620px] -translate-y-1/2 opacity-15" />
      <div className="anim-blob absolute -left-40 top-20 size-[420px] rounded-full bg-[radial-gradient(closest-side,rgb(0_52_175/0.55),transparent_70%)] blur-2xl" />
    </div>
  );
}

function OrbitRings() {
  const id = useId();
  const stroke = `url(#${id})`;
  return (
    <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
      <defs>
        <linearGradient id={id}>
          <stop offset="0%" stopColor="#67D6FF" stopOpacity="0" />
          <stop offset="40%" stopColor="#67D6FF" stopOpacity="0.35" />
          <stop offset="60%" stopColor="#67D6FF" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#67D6FF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g transform="translate(600 380) rotate(-15)">
        <g fill="none" stroke={stroke}>
          <ellipse rx="540" ry="180" />
          <ellipse rx="420" ry="140" opacity="0.8" />
          <ellipse rx="300" ry="100" opacity="0.6" />
        </g>
        <g fill="#67D6FF">
          <circle cx="540" r="4" className="anim-twinkle" />
          <circle cx="-420" r="3" />
          <circle cx="-300" cy="40" r="2.5" />
          <circle cx="280" cy="60" r="3" fill="#FFFFFF" className="anim-twinkle" />
        </g>
      </g>
    </svg>
  );
}

export function StarCompass({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 200 200" aria-hidden className={className}>
      <defs>
        <radialGradient id={id}>
          <stop offset="0%" stopColor="#67D6FF" stopOpacity="0.9" />
          <stop offset="60%" stopColor="#67D6FF" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#67D6FF" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="100" r="100" fill={`url(#${id})`} />
      <path
        d="M100 10 106 92 190 100 106 108 100 190 94 108 10 100 94 92Z"
        fill="none"
        stroke="#67D6FF"
        strokeWidth="0.6"
        opacity="0.7"
      />
      <path d="M100 30 104 96 170 100 104 104 100 170 96 104 30 100 96 96Z" fill="#67D6FF" opacity="0.35" />
    </svg>
  );
}
