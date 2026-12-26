import type { Metadata } from 'next';
import { Check } from 'lucide-react';
import { TAGLINE } from '@/lib/site';
import { BrandBackdrop } from '@/components/brand/BrandBackdrop';

export const metadata: Metadata = { robots: { index: false } };

const POINTS = [
  '面試心得經人工審核後才公開',
  '上市櫃公司薪資來自政府公開資料',
  '公開頁面不顯示你的暱稱與 Email',
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="account-layout grid lg:min-h-[calc(100dvh-72px)] lg:grid-cols-[1.05fr_1fr]">
      <aside className="on-dark relative hidden items-center px-12 py-16 lg:flex">
        <BrandBackdrop className="account-sky" />
        <div className="relative z-20 mx-auto max-w-md">
          <p className="text-4xl font-extrabold leading-tight tracking-tight xl:text-5xl">
            {TAGLINE[0]}
            <br />
            <span className="text-gradient-hero">{TAGLINE[1]}</span>
          </p>
          <ul className="mt-8 grid gap-3">
            {POINTS.map((point) => (
              <li key={point} className="flex items-center gap-3 text-sm font-medium text-white/85">
                <span aria-hidden className="glass flex size-8 shrink-0 items-center justify-center rounded-full text-brand-light">
                  <Check className="size-4" />
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>
      </aside>
      <div className="flex items-center px-4 py-12 md:py-20">{children}</div>
    </div>
  );
}
