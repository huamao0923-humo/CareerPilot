import Link from 'next/link';
import { Sparkles, ShieldCheck, TrendingUp, MessagesSquare } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { OrbitBackground } from '@/components/brand/OrbitBackground';
import { StarCompass } from '@/components/brand/StarCompass';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-[calc(100vh-4rem)] grid lg:grid-cols-[1.05fr_1fr]">
      {/* 左側品牌敘事面板 — Glass Layers */}
      <aside className="relative hidden flex-col justify-between overflow-hidden px-12 py-16 lg:flex"
        style={{ background: 'var(--gradient-hero-glass)' }}>
        {/* Glass Layers 背景 */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -inset-40 opacity-30 animate-glass-shift"
            style={{
              background: 'linear-gradient(135deg, rgba(103, 214, 255, 0.2) 0%, rgba(45, 132, 255, 0.1) 100%)',
            }}
          />
          <div className="absolute inset-0 opacity-20"
            style={{
              background: 'repeating-linear-gradient(90deg, transparent, transparent 50px, rgba(67, 160, 255, 0.1) 50px, rgba(67, 160, 255, 0.1) 100px)',
            }}
          />
        </div>

        {/* 微妙的軌道環 — 只顯示一層，不會太搶眼 */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-1/2 h-[150%] w-[120%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-white/8" />
        </div>

        {/* Star compass decorative — 非常淡 */}
        <div aria-hidden className="pointer-events-none absolute right-10 top-1/2 -translate-y-1/2 opacity-8">
          <StarCompass size={280} tone="dark" animated />
        </div>

        {/* 極簡 glow blob */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -top-16 left-1/4 size-80 rounded-full bg-white/8 blur-3xl" />
          <div className="absolute bottom-0 right-1/4 size-64 rounded-full bg-brand-sky/10 blur-3xl" />
        </div>

        {/* Logo */}
        <div className="relative z-10">
          <Link
            href="/"
            className="inline-flex items-center transition-opacity hover:opacity-80"
            aria-label="Career Scope 職涯系統"
          >
            <Logo size={40} variant="white" withWordmark />
          </Link>
        </div>

        {/* Brand copy */}
        <div className="relative z-10 max-w-sm space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-white/90 backdrop-blur">
            <Sparkles className="size-3.5" /> Real Career Data
          </div>
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-white md:text-4xl">
            探索職涯方向，
            <br />
            成就<span className="text-gradient-brand-hero">更好的你</span>
          </h1>
          <p className="text-base leading-relaxed text-white/70">
            Career Scope 用真實數據導航你的職涯：連結 12,000+ 名職人，看清每間公司的薪資、面試與文化。
          </p>

          <ul className="grid gap-3 pt-2">
            {[
              { icon: TrendingUp, text: '5,200+ 公司薪資排行與散佈分析' },
              { icon: MessagesSquare, text: '12,000+ 篇真實面試心得與職場分享' },
              { icon: ShieldCheck, text: '匿名分享機制，貢獻值換取進階數據' },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm font-medium text-white/80">
                <span className="flex size-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur">
                  <Icon className="size-4" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 text-xs text-white/40">
          © {new Date().getFullYear()} Career Scope 職涯系統
        </div>
      </aside>

      {/* 右側表單區 */}
      <section className="flex items-center justify-center px-4 py-12 sm:px-6 lg:py-16">
        <div className="w-full max-w-md">{children}</div>
      </section>
    </main>
  );
}
