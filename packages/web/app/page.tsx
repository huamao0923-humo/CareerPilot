import Link from 'next/link';
import {
  Sparkles,
  Rocket,
  Shield,
  Coins,
  Coffee,
  Globe,
  Flame,
  ArrowRight,
  Newspaper,
  Building2,
  TrendingUp,
  PenLine,
  type LucideIcon,
} from 'lucide-react';
import CompanySearch from '@/components/company/CompanySearch';
import { Container } from '@/components/blocks/Container';
import { SectionHeader } from '@/components/blocks/SectionHeader';
import { TagPill } from '@/components/blocks/TagPill';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { StarCompass } from '@/components/brand/StarCompass';
import { cn } from '@/lib/utils';

export const revalidate = 21600; // 6h

type Tone = 'sky' | 'emerald' | 'coral' | 'primary' | 'amber' | 'violet';

const PERSONAS: Array<{
  icon: LucideIcon;
  title: string;
  desc: string;
  cta: string;
  href: string;
  tone: Tone;
  badge?: string;
}> = [
  {
    icon: Sparkles,
    title: '我是求職新手',
    desc: '剛踏入職場或準備面試？這裡有前輩留下的考古題與流程分享，讓你不再手足無措。',
    cta: '查看最新情報',
    href: '/latest-news',
    tone: 'sky',
  },
  {
    icon: Rocket,
    title: '我想轉職加薪',
    desc: '不確定薪資行情？透過大數據透視產業水平，找到真正願意給高薪的伯樂。',
    cta: '探索薪資數據',
    href: '/salary-rank',
    tone: 'emerald',
    badge: 'HOT',
  },
  {
    icon: Shield,
    title: '我是資深職人',
    desc: '職場打滾多年，看盡百態？你的經驗價值連城。匿名分享，幫助後輩避雷。',
    cta: '發布職場情報',
    href: '/create-post',
    tone: 'coral',
  },
];

const COLLECTIONS: Array<{
  icon: LucideIcon;
  title: string;
  desc: string;
  href: string;
  tone: Tone;
}> = [
  { icon: Coins, title: '年薪百萬俱樂部', desc: '平均年薪超過 100 萬的頂尖企業', href: '/companies?tag=high-salary', tone: 'amber' },
  { icon: Coffee, title: '準時下班好去處', desc: '工時正常、WLB 平衡的養老聖地', href: '/companies?tag=wlb', tone: 'emerald' },
  { icon: Rocket, title: '成長飛快獨角獸', desc: '新創氛圍、升遷機會多的潛力股', href: '/companies?tag=startup', tone: 'coral' },
  { icon: Globe, title: '外商福利大揭密', desc: '特休多、薪資優的知名外商', href: '/companies?tag=foreign', tone: 'sky' },
];

const HOT_TAGS: Array<{ label: string; tone: Tone }> = [
  { label: '台積電', tone: 'primary' },
  { label: '遠端工作', tone: 'sky' },
  { label: '分紅', tone: 'amber' },
  { label: '無經驗可', tone: 'emerald' },
  { label: '軟體工程師', tone: 'violet' },
  { label: '外派機會', tone: 'coral' },
  { label: '不加班', tone: 'emerald' },
  { label: '面試有筆試', tone: 'primary' },
];

const ENTRY_LINKS: Array<{ icon: LucideIcon; title: string; desc: string; href: string }> = [
  { icon: Newspaper, title: '最新情報', desc: '面試心得 × 職場現況', href: '/latest-news' },
  { icon: Building2, title: '公司搜索', desc: '5,200+ 家企業資料', href: '/companies' },
  { icon: TrendingUp, title: '數據趨勢', desc: '薪資排行 + 散佈圖', href: '/salary-rank' },
];

export default function HomePage() {
  return (
    <main className="min-h-screen">

      {/* ── Hero ────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden" style={{ background: 'var(--gradient-hero-pulse)' }}>
        {/* Data Pulse Background — 散佈圖剪影 */}
        <svg
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-8 w-full h-full"
          viewBox="0 0 400 400"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <linearGradient id="pulse-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#67D6FF" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#2D84FF" stopOpacity="0.1" />
            </linearGradient>
          </defs>
          {/* 散點圖節點模擬 */}
          {[...Array(12)].map((_, i) => (
            <circle
              key={i}
              cx={Math.random() * 400}
              cy={Math.random() * 400}
              r={Math.random() * 3 + 1.5}
              fill="url(#pulse-grad)"
              className="animate-pulse-node"
              style={{ animationDelay: `${i * 0.25}s` }}
            />
          ))}
          {/* 趨勢線 */}
          <polyline
            points="50,350 100,300 150,280 200,250 250,200 300,150 350,100"
            stroke="#67D6FF"
            strokeWidth="1"
            fill="none"
            opacity="0.15"
          />
        </svg>

        {/* 細微軌道環（保留但縮小） */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-1/2 h-[180%] w-[200%] -translate-x-1/2 -translate-y-1/2 -rotate-[20deg] rounded-[50%] border border-brand-light/10" />
        </div>

        {/* 微光 blob */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -top-40 right-1/3 size-[500px] rounded-full bg-brand-sky/15 blur-3xl [animation:var(--animate-blob)] [animation-duration:8s]" />
        </div>

        {/* Hero content */}
        <Container className="relative z-10 py-24 text-center md:py-32">
          {/* Eyebrow */}
          <div className="mb-8 flex justify-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-white/90 backdrop-blur">
              <Sparkles className="size-3.5" /> Career Scope · AI 職涯副駕駛
            </div>
          </div>

          {/* Title */}
          <h1 className="mx-auto max-w-4xl text-5xl font-extrabold leading-[1.1] tracking-tight text-white md:text-7xl">
            探索
            <span className="text-gradient-brand-hero">職涯方向</span>
            <br />
            成就更好的你
          </h1>

          {/* Subtitle */}
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/75 md:text-xl">
            Career Scope 用真實數據導航你的職涯：薪資結構、面試考題、職場評價，一站掌握。
          </p>

          {/* CTA buttons */}
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild variant="gradient" size="xl" className="shadow-glow-sky">
              <Link href="/salary-rank">
                <TrendingUp className="size-4" />
                探索薪資數據
              </Link>
            </Button>
            <Button
              asChild
              size="xl"
              className="border-2 border-white/30 bg-transparent text-white hover:bg-white/10 hover:border-white/50"
            >
              <Link href="/latest-news">
                <Newspaper className="size-4" />
                最新情報
              </Link>
            </Button>
          </div>

          {/* Search bar */}
          <div className="mt-10 mx-auto max-w-xl">
            <CompanySearch />
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs font-semibold text-white/50">熱門：</span>
              {['聯發科', '鴻海', '華碩', 'Google Taiwan', '廣達'].map((tag) => (
                <Link
                  key={tag}
                  href={`/companies?q=${encodeURIComponent(tag)}`}
                  className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-white/80 backdrop-blur transition-colors hover:bg-white/20 hover:text-white"
                >
                  {tag}
                </Link>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { value: '5,200+', label: '家公司' },
              { value: '12,438', label: '萬筆評論' },
              { value: '12', label: '大產業別' },
              { value: '38萬', label: '薪資數據' },
            ].map(({ value, label }) => (
              <div key={label} className="flex flex-col items-center gap-0.5 rounded-(--radius-md) bg-white/10 py-4 backdrop-blur-sm border border-white/10">
                <span className="text-2xl font-extrabold tabular-nums text-white md:text-3xl">{value}</span>
                <span className="text-xs font-medium text-white/65">{label}</span>
              </div>
            ))}
          </div>
        </Container>

        {/* Gradient fade to background */}
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-0 inset-x-0 h-40"
          style={{ backgroundImage: 'linear-gradient(to bottom, transparent, var(--background))' }}
        />
      </section>

      {/* ── Persona Cards (float over gradient fade) ─────────────── */}
      <Container as="section" className="-mt-8 relative z-10">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {PERSONAS.map((p) => (
            <PersonaCard key={p.title} {...p} />
          ))}
        </div>
      </Container>

      {/* ── 快速入口 ─────────────────────────────────────────────── */}
      <Container as="section" className="mt-20">
        <SectionHeader
          eyebrow="QUICK START"
          title="想快速開始？"
          subtitle="從這三個入口認識台灣職場真實樣貌"
        />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {ENTRY_LINKS.map(({ icon: Icon, title, desc, href }) => (
            <Link
              key={href}
              href={href}
              className="group flex items-center justify-between rounded-lg border border-border/60 bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
            >
              <div className="flex items-center gap-4">
                <div className="flex size-12 items-center justify-center rounded-(--radius) bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="size-5" />
                </div>
                <div>
                  <div className="font-bold text-foreground">{title}</div>
                  <div className="text-xs text-muted-foreground">{desc}</div>
                </div>
              </div>
              <ArrowRight className="size-4 text-muted-foreground transition-all group-hover:translate-x-1 group-hover:text-primary" />
            </Link>
          ))}
        </div>
      </Container>

      {/* ── Collections ──────────────────────────────────────────── */}
      <Container as="section" className="mt-24 md:mt-32">
        <SectionHeader
          align="center"
          eyebrow="CURATED COLLECTIONS"
          title="精選職場主題"
          subtitle="不知道從何看起？試試這些熱門分類"
        />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {COLLECTIONS.map((c) => (
            <CollectionCard key={c.title} {...c} />
          ))}
        </div>
      </Container>

      {/* ── Hot Tags ─────────────────────────────────────────────── */}
      <section className="mt-24 border-y border-border/50 bg-muted/40 py-16 md:py-20">
        <Container>
          <SectionHeader
            align="center"
            eyebrow="TRENDING NOW"
            icon={<Flame />}
            title="大家都在搜"
          />
          <div className="flex flex-wrap justify-center gap-2.5">
            {HOT_TAGS.map(({ label, tone }) => (
              <TagPill key={label} href={`/companies?q=${encodeURIComponent(label)}`} tone={tone}>
                #{label}
              </TagPill>
            ))}
          </div>
        </Container>
      </section>

      {/* ── Bottom CTA ───────────────────────────────────────────── */}
      <Container as="section" className="my-20 md:my-28">
        <div className="relative overflow-hidden rounded-(--radius-xl) bg-brand-deep-navy px-8 py-16 text-center shadow-2xl md:px-16 md:py-24">
          {/* Orbit decoration */}
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <div className="absolute left-1/2 top-1/2 h-[200%] w-[180%] -translate-x-1/2 -translate-y-1/2 -rotate-12 rounded-[50%] border border-brand-light/15" />
            <div className="absolute left-1/2 top-1/2 h-[150%] w-[130%] -translate-x-1/2 -translate-y-1/2 rotate-[8deg] rounded-[50%] border border-brand-sky/12" />
          </div>
          <div aria-hidden className="pointer-events-none absolute right-8 top-1/2 -translate-y-1/2 opacity-15 md:right-16">
            <StarCompass size={180} tone="dark" animated />
          </div>

          <div className="relative">
            <Badge variant="hot" className="mb-6">
              <Sparkles className="size-3" /> 加入 Career Scope 社群
            </Badge>
            <h2 className="text-3xl font-extrabold leading-tight text-white md:text-5xl">
              你的經驗，能改變
              <br />
              某個人的職涯
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-white/70 md:text-lg">
              現在就加入 Career Scope 職人社群，累積貢獻值、解鎖更多進階數據。
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button asChild variant="gradient" size="xl">
                <Link href="/create-post">
                  <PenLine className="size-4" />
                  立即分享心得
                </Link>
              </Button>
              <Button
                asChild
                size="xl"
                className="border-2 border-white/30 bg-transparent text-white hover:bg-white/10"
              >
                <Link href="/register">免費註冊會員</Link>
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </main>
  );
}

// ── Helper components ──────────────────────────────────────────


const TONE_BG: Record<Tone, string> = {
  primary: 'bg-primary/10 text-primary',
  coral: 'bg-coral/10 text-coral',
  emerald: 'bg-emerald-brand/10 text-emerald-brand',
  amber: 'bg-amber-brand/15 text-amber-brand',
  sky: 'bg-sky-brand/10 text-sky-brand',
  violet: 'bg-violet-brand/10 text-violet-brand',
};

const TONE_GLOW: Record<Tone, string> = {
  primary: 'group-hover:shadow-glow-primary',
  coral: 'group-hover:shadow-glow-coral',
  emerald: 'group-hover:shadow-glow-emerald',
  amber: 'group-hover:shadow-glow-amber',
  sky: 'group-hover:shadow-glow-primary',
  violet: 'group-hover:shadow-glow-primary',
};

const TONE_BAR: Record<Tone, string> = {
  primary: 'bg-primary',
  coral: 'bg-coral',
  emerald: 'bg-emerald-brand',
  amber: 'bg-amber-brand',
  sky: 'bg-sky-brand',
  violet: 'bg-violet-brand',
};

function PersonaCard({
  icon: Icon,
  title,
  desc,
  cta,
  href,
  tone,
  badge,
}: {
  icon: LucideIcon;
  title: string;
  desc: string;
  cta: string;
  href: string;
  tone: Tone;
  badge?: string;
}) {
  return (
    <Card
      className={cn(
        'group relative gap-5 overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-primary/20',
        TONE_GLOW[tone]
      )}
    >
      {/* Colour bar at top */}
      <div className={cn('absolute inset-x-0 top-0 h-1', TONE_BAR[tone])} />
      {badge && (
        <Badge variant="hot" className="absolute right-5 top-4">
          {badge}
        </Badge>
      )}
      <div
        className={cn(
          'mt-2 flex size-14 items-center justify-center rounded-(--radius-md) [&_svg]:size-7 transition-transform group-hover:scale-105',
          TONE_BG[tone]
        )}
      >
        <Icon />
      </div>
      <div className="space-y-2">
        <h3 className="text-xl font-extrabold tracking-tight text-foreground">{title}</h3>
        <p className="text-sm leading-relaxed text-muted-foreground">{desc}</p>
      </div>
      <Link
        href={href}
        className={cn(
          'mt-2 inline-flex w-fit items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold transition-all group-hover:gap-2.5',
          TONE_BG[tone]
        )}
      >
        {cta}
        <ArrowRight className="size-3.5" />
      </Link>
    </Card>
  );
}

function CollectionCard({
  icon: Icon,
  title,
  desc,
  href,
  tone,
}: {
  icon: LucideIcon;
  title: string;
  desc: string;
  href: string;
  tone: Tone;
}) {
  return (
    <Link
      href={href}
      className="group flex flex-col gap-4 rounded-lg border border-border/60 bg-card p-6 transition-all hover:-translate-y-1 hover:border-primary/30 hover:shadow-md"
    >
      <div
        className={cn(
          'flex size-12 items-center justify-center rounded-(--radius) [&_svg]:size-6 transition-transform group-hover:scale-110',
          TONE_BG[tone]
        )}
      >
        <Icon />
      </div>
      <div className="space-y-1">
        <h3 className="font-bold text-foreground">{title}</h3>
        <p className="text-xs leading-relaxed text-muted-foreground">{desc}</p>
      </div>
      <div className="mt-auto flex items-center gap-1 text-xs font-bold text-primary opacity-0 transition-opacity group-hover:opacity-100">
        探索 <ArrowRight className="size-3" />
      </div>
    </Link>
  );
}
