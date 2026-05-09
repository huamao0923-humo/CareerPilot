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
import { PageHero } from '@/components/blocks/PageHero';
import { SectionHeader } from '@/components/blocks/SectionHeader';
import { StatCard } from '@/components/blocks/StatCard';
import { TagPill } from '@/components/blocks/TagPill';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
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
  { icon: Building2, title: '公司檢索', desc: '5,200+ 家企業資料', href: '/companies' },
  { icon: TrendingUp, title: '數據透視', desc: '薪資排行 + 散佈圖', href: '/salary-rank' },
];

export default function HomePage() {
  return (
    <main className="min-h-screen">
      {/* Hero */}
      <PageHero
        variant="home"
        eyebrow={
          <>
            <Sparkles className="size-3.5" /> TAIWAN CAREER GUIDE
          </>
        }
        title={
          <>
            你的職涯，
            <br className="md:hidden" />
            由<span className="text-gradient-brand">真實數據</span>導航
          </>
        }
        subtitle="告別資訊不對稱。這裡有最真實的薪資結構、面試考題與職場評價。加入我們，一起點亮台灣職場的每一個角落。"
        bottomSlot={
          <div className="mx-auto max-w-2xl space-y-8">
            <CompanySearch />
            <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-muted-foreground">
              <StatCard variant="inline" tone="primary" label="家公司資料" value="5,200+" icon={<Building2 />} />
              <StatCard variant="inline" tone="emerald" label="篇真實評論" value="12,438" icon={<Sparkles />} />
              <StatCard variant="inline" tone="amber" label="大產業涵蓋" value="12" icon={<Globe />} />
            </div>
          </div>
        }
      />

      {/* Persona */}
      <Container as="section" className="-mt-16 md:-mt-20 relative z-20">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {PERSONAS.map((p) => (
            <PersonaCard key={p.title} {...p} />
          ))}
        </div>
      </Container>

      {/* 快速入口 */}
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
              className="group flex items-center justify-between rounded-[var(--radius-lg)] border border-border/60 bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
            >
              <div className="flex items-center gap-4">
                <div className="flex size-12 items-center justify-center rounded-[var(--radius)] bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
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

      {/* Collections */}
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

      {/* Hot Tags */}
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

      {/* Bottom CTA */}
      <Container as="section" className="my-20 md:my-28">
        <div className="relative overflow-hidden rounded-[var(--radius-xl)] bg-foreground px-8 py-14 text-center shadow-2xl md:px-16 md:py-20">
          <div
            aria-hidden
            className="absolute inset-0 opacity-40 mix-blend-screen"
            style={{ backgroundImage: 'var(--gradient-hero)' }}
          />
          <div className="relative">
            <Badge variant="hot" className="mb-5">
              <Sparkles className="size-3" /> 加入社群
            </Badge>
            <h2 className="text-3xl font-extrabold leading-tight text-background md:text-5xl">
              你的經驗，能改變
              <br className="md:hidden" />
              某個人的職涯
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-background/70 md:text-lg">
              現在就加入全台最大的職人社群，累積貢獻值，解鎖更多進階數據。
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
                className="border-2 border-background/30 bg-transparent text-background hover:bg-background/10"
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
        'group relative gap-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/20',
        TONE_GLOW[tone]
      )}
    >
      {badge && (
        <Badge variant="hot" className="absolute right-5 top-5">
          {badge}
        </Badge>
      )}
      <div
        className={cn(
          'flex size-14 items-center justify-center rounded-[var(--radius-md)] [&_svg]:size-7 transition-transform group-hover:scale-105',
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
      className="group flex flex-col gap-4 rounded-[var(--radius-lg)] border border-border/60 bg-card p-6 transition-all hover:-translate-y-1 hover:border-primary/30 hover:shadow-md"
    >
      <div
        className={cn(
          'flex size-12 items-center justify-center rounded-[var(--radius)] [&_svg]:size-6 transition-transform group-hover:scale-110',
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
