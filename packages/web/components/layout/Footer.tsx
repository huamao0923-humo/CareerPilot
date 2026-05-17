import Link from 'next/link';
import { Logo } from '@/components/brand/Logo';
import { StarCompass } from '@/components/brand/icons';

const FOOTER_COLS: { title: string; items: { label: string; href: string }[] }[] = [
  {
    title: '探索',
    items: [
      { label: '最新情報', href: '/latest-news' },
      { label: '公司檢索', href: '/companies' },
      { label: '數據透視', href: '/salary-rank' },
      { label: '求職策略', href: '/strategy' },
    ],
  },
  {
    title: '帳號',
    items: [
      { label: '登入', href: '/login' },
      { label: '免費註冊', href: '/register' },
      { label: '個人檔案', href: '/profile' },
      { label: '分享情報', href: '/create-post' },
    ],
  },
  {
    title: '關於',
    items: [
      { label: 'Career Scope', href: '#' },
      { label: '編輯室', href: '#' },
      { label: '資料來源', href: '#' },
      { label: '加入我們', href: '#' },
    ],
  },
  {
    title: '支援',
    items: [
      { label: '幫助中心', href: '#' },
      { label: '聯絡我們', href: '#' },
      { label: '隱私政策', href: '#' },
      { label: '服務條款', href: '#' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="relative bg-navy-950 text-white overflow-hidden">
      <div aria-hidden className="absolute -top-20 -right-20 pointer-events-none">
        <StarCompass size={420} opacity={0.08} />
      </div>

      <div className="relative max-w-[1280px] mx-auto px-5 md:px-8 pt-16 md:pt-20 pb-10">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-12">
          {/* Brand column */}
          <div className="col-span-2 md:col-span-4">
            <Link href="/" aria-label="Career Scope 職涯系統">
              <Logo size={40} dark />
            </Link>
            <p className="font-tc mt-6 text-white/70 text-[14px] leading-relaxed max-w-[300px]">
              用真實數據為台灣工作者導航 — 不再憑感覺選工作。
            </p>
            <p className="mt-4 text-white/40 text-[12.5px]">
              Discover Your Direction · Achieve Greater You.
            </p>
            <div className="mt-6 flex items-center gap-2 p-1.5 rounded-xl glass">
              <input
                className="flex-1 h-10 bg-transparent outline-none text-white/90 placeholder:text-white/40 text-[13.5px] px-3 font-tc"
                placeholder="輸入 e-mail 訂閱每週情報"
                aria-label="訂閱電子報"
              />
              <button
                type="button"
                className="h-10 px-4 rounded-lg bg-career hover:bg-career-500 font-semibold text-[13px]"
              >
                <span className="font-tc">訂閱</span>
              </button>
            </div>
            <div className="mt-6 flex items-center gap-2">
              {['IG', 'FB', 'X', 'LinkedIn', 'Threads'].map((s) => (
                <a
                  key={s}
                  href="#"
                  aria-label={s}
                  className="w-9 h-9 rounded-lg glass flex items-center justify-center text-[11px] font-bold tracking-wide hover:bg-white/15"
                >
                  {s}
                </a>
              ))}
            </div>
          </div>

          {FOOTER_COLS.map((col) => (
            <div key={col.title} className="md:col-span-2">
              <h5 className="font-tc font-extrabold text-white/90 text-[14px] tracking-wider mb-4">
                {col.title}
              </h5>
              <ul className="space-y-2.5">
                {col.items.map((it) => (
                  <li key={it.label}>
                    <Link
                      href={it.href}
                      className="font-tc text-white/55 hover:text-white text-[13.5px]"
                    >
                      {it.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 pt-6 border-t border-white/10 flex flex-col gap-3 md:flex-row md:items-center md:justify-between text-[12px] text-white/40">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>© {new Date().getFullYear()} Career Scope. 職涯系統股份有限公司</span>
            <span className="hidden md:inline">·</span>
            <span className="font-tc">台北市信義區基隆路一段 178 號 5 樓</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono tracking-wider">DISCOVER YOUR DIRECTION</span>
            <span className="w-1 h-1 rounded-full bg-white/30" />
            <span className="font-tc">v3.2 · build 2026.05</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
