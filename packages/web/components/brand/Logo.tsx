import { useId } from 'react';
import { SITE_NAME } from '@/lib/site';

/** 盾牌標誌加字標；文字顏色跟著外層，深色底直接放即可。 */
export function Logo() {
  return (
    <span className="inline-flex items-center gap-2">
      <ShieldCompass />
      <span className="flex flex-col leading-none">
        <span className="text-[20px] font-extrabold tracking-[0.065em]">{SITE_NAME}</span>
        <span className="mt-1 text-[11px] font-bold tracking-[0.14em] opacity-80">CareerPilot</span>
      </span>
    </span>
  );
}

function ShieldCompass() {
  const id = useId();
  return (
    <svg className="brand-shield" viewBox="0 0 48 56" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}ice`} x1=".25" y1=".96" x2=".71" y2=".04">
          <stop stopColor="#fff" />
          <stop offset=".34" stopColor="#99daff" />
          <stop offset=".63" stopColor="#307fff" />
          <stop offset="1" stopColor="#0034af" />
        </linearGradient>
        <linearGradient id={`${id}spark`} x1=".1" y1="1" x2="1" y2=".2">
          <stop stopColor="#113cb2" />
          <stop offset="1" stopColor="#000d47" />
        </linearGradient>
      </defs>
      <path
        d="M24 1 Q34 7 46 9 C46 32 43 42 24 55 C5 42 2 32 2 9 Q14 7 24 1Z"
        fill={`url(#${id}ice)`}
        stroke="#b7eaff"
        strokeWidth="1"
      />
      <path d="M24 2Q13 8 3 10 Q3 41 24 54Z" fill="#fff" opacity=".23" />
      <path
        d="M24 1 Q26 14 36 16 Q27.2 18 26.8 24 L24 54 L21.2 24 Q21 19 12 16 Q22 14 24 1"
        fill={`url(#${id}spark)`}
        stroke="#dcf6ff"
        strokeWidth="1"
      />
    </svg>
  );
}
