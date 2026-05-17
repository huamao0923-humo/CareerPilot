import Link from 'next/link';
import { Logo } from '@/components/brand/Logo';
import { Eyebrow } from '@/components/brand/Brand';
import {
  IBolt,
  ICheck,
  IMessage,
  IShield,
  OrbitRings,
  StarCompass,
} from '@/components/brand/icons';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-[calc(100vh-4.5rem)] grid lg:grid-cols-[1.05fr_1fr]">
      {/* 左側品牌敘事面板 */}
      <aside className="relative hidden flex-col justify-between overflow-hidden px-12 py-16 hero-bg noise lg:flex">
        <OrbitRings tone="#67D6FF" />
        <div aria-hidden className="pointer-events-none absolute -right-20 top-1/2 -translate-y-1/2 opacity-90">
          <StarCompass size={520} opacity={0.14} />
        </div>
        <div
          aria-hidden
          className="absolute -left-40 top-32 w-[480px] h-[480px] rounded-full anim-blob pointer-events-none"
          style={{ background: 'radial-gradient(closest-side, rgba(0,52,175,0.5), transparent 70%)', filter: 'blur(40px)' }}
        />

        <div className="relative z-10">
          <Link
            href="/"
            className="inline-flex items-center transition-opacity hover:opacity-80"
            aria-label="Career Scope 職涯系統"
          >
            <Logo size={40} dark />
          </Link>
        </div>

        <div className="relative z-10 max-w-md space-y-7">
          <Eyebrow icon={<IBolt size={14} className="text-sky2-300" />}>
            <span className="font-tc">Real Career Data</span>
          </Eyebrow>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-white md:text-5xl">
            <span className="font-tc">探索職涯方向，</span>
            <br />
            <span className="font-tc">成就 </span>
            <span className="text-gradient-hero font-tc">更好的你</span>
          </h1>
          <p className="font-tc text-base leading-relaxed text-white/75">
            Career Scope 用真實數據導航你的職涯：連結 12,000+ 名職人，看清每間公司的薪資、面試與文化。
          </p>

          <ul className="grid gap-3 pt-2">
            {[
              { icon: <ICheck size={14} />, text: '5,200+ 公司薪資排行與散佈分析' },
              { icon: <IMessage size={14} />, text: '12,000+ 篇真實面試心得與職場分享' },
              { icon: <IShield size={14} />, text: '匿名分享機制，貢獻值換取進階數據' },
            ].map(({ icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm font-medium text-white/80 font-tc">
                <span className="flex size-8 items-center justify-center rounded-full glass text-sky2-300">
                  {icon}
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 text-xs text-white/40 font-tc">
          © {new Date().getFullYear()} Career Scope 職涯系統
        </div>
      </aside>

      {/* 右側表單區 */}
      <section className="flex items-center justify-center bg-[#F4F7FC] px-4 py-12 sm:px-6 lg:py-16">
        <div className="w-full max-w-md">{children}</div>
      </section>
    </main>
  );
}
