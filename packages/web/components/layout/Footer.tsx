import Link from 'next/link';
import { Logo } from '@/components/brand/Logo';
import { StarCompass } from '@/components/brand/StarCompass';

const FOOTER_LINKS: { section: string; links: { label: string; href: string }[] }[] = [
  {
    section: '探索',
    links: [
      { label: '最新情報', href: '/latest-news' },
      { label: '公司檢索', href: '/companies' },
      { label: '薪資數據', href: '/salary-rank' },
      { label: '求職策略', href: '/strategy' },
    ],
  },
  {
    section: '帳號',
    links: [
      { label: '登入', href: '/login' },
      { label: '免費註冊', href: '/register' },
      { label: '分享情報', href: '/create-post' },
      { label: '個人檔案', href: '/profile' },
    ],
  },
  {
    section: '關於',
    links: [
      { label: '使用條款', href: '#' },
      { label: '隱私政策', href: '#' },
      { label: '聯絡我們', href: '#' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-brand-deep-navy text-white">
      {/* Subtle orbit decoration */}
      <div aria-hidden className="pointer-events-none absolute -right-24 -top-16 opacity-10">
        <StarCompass size={200} tone="dark" />
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute bottom-0 left-1/4 size-64 rounded-full bg-brand-icy/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 lg:grid-cols-[2fr_1fr_1fr_1fr]">
          {/* Brand column */}
          <div className="col-span-2 lg:col-span-1 space-y-4">
            <Link href="/" aria-label="Career Scope 職涯系統">
              <Logo size={36} variant="white" withWordmark />
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-white/60">
              用真實數據導航你的職涯。薪資結構、面試考題、職場評價，一站掌握。
            </p>
            <p className="text-xs text-white/35 mt-2">
              探索職涯方向・成就更好的你
            </p>
          </div>

          {/* Link columns */}
          {FOOTER_LINKS.map(({ section, links }) => (
            <div key={section} className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-white/50">
                {section}
              </h3>
              <ul className="space-y-2">
                {links.map(({ label, href }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="text-sm text-white/65 transition-colors hover:text-white"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 sm:flex-row">
          <p className="text-xs text-white/35">
            © {new Date().getFullYear()} Career Scope 職涯系統. All rights reserved.
          </p>
          <p className="text-xs text-white/25">
            Discover Your Direction, Achieve Greater You.
          </p>
        </div>
      </div>
    </footer>
  );
}
