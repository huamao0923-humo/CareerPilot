import Link from 'next/link';
import { Sparkles, ShieldCheck, TrendingUp, MessagesSquare } from 'lucide-react';
import { MeshGradient } from '@/components/blocks/MeshGradient';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-[calc(100vh-4rem)] grid lg:grid-cols-[1.05fr_1fr]">
      {/* 左側品牌敘事面板 */}
      <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-border/50 px-12 py-16 lg:flex">
        <MeshGradient intensity="vivid" />
        <div className="relative z-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-foreground transition-opacity hover:opacity-80"
          >
            <span className="flex size-10 items-center justify-center rounded-[var(--radius)] bg-gradient-cta font-extrabold text-white shadow-glow-primary">
              職
            </span>
            <span className="text-lg font-extrabold tracking-tight">台灣職人攻略網</span>
          </Link>
        </div>

        <div className="relative z-10 max-w-sm space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-card/80 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-foreground/70 backdrop-blur">
            <Sparkles className="size-3.5" /> Real Career Data
          </div>
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-foreground md:text-4xl">
            真實職場數據，
            <br />
            從這裡<span className="text-gradient-brand">展開</span>
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground">
            告別人力銀行的話術與假薪資。連結 12,000+ 名真實職人，看清每間公司的薪資、面試與文化。
          </p>

          <ul className="grid gap-3 pt-2">
            {[
              { icon: TrendingUp, text: '5,200+ 公司薪資排行與散佈分析' },
              { icon: MessagesSquare, text: '12,000+ 篇真實面試心得與職場分享' },
              { icon: ShieldCheck, text: '匿名分享機制，貢獻值換取進階數據' },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm font-medium text-foreground/80">
                <span className="flex size-8 items-center justify-center rounded-full bg-card/80 text-primary backdrop-blur">
                  <Icon className="size-4" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 text-xs text-muted-foreground">
          © {new Date().getFullYear()} 台灣職人攻略網
        </div>
      </aside>

      {/* 右側表單區 */}
      <section className="flex items-center justify-center px-4 py-12 sm:px-6 lg:py-16">
        <div className="w-full max-w-md">{children}</div>
      </section>
    </main>
  );
}
