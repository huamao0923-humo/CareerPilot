import {
  Sparkles,
  Rocket,
  Shield,
  Coffee,
  Flame,
  Target,
  Briefcase,
  FileText,
  BookOpen,
  MessageSquare,
  Map,
  Bell,
  Award,
  TrendingUp,
  Settings,
  type LucideIcon,
} from 'lucide-react';
import { Container } from '@/components/blocks/Container';
import { PageHero } from '@/components/blocks/PageHero';
import { SectionHeader } from '@/components/blocks/SectionHeader';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Logo } from '@/components/brand/Logo';
import { OrbitBackground } from '@/components/brand/OrbitBackground';
import { StarCompass } from '@/components/brand/StarCompass';
import { ShieldFragments } from '@/components/brand/ShieldFragments';

export const metadata = { title: 'Brand Styleguide' };

type Swatch = { name: string; hex: string; oklch: string; usage: string };

const PRIMARY_SWATCHES: Swatch[] = [
  { name: 'Deep Navy', hex: '#03286B', oklch: 'oklch(0.28 0.14 265)', usage: 'Hero 底色 / 強調' },
  { name: 'Career Blue', hex: '#0034AF', oklch: 'oklch(0.40 0.20 265)', usage: '主品牌色 / Primary' },
];

const SECONDARY_SWATCHES: Swatch[] = [
  { name: 'Icy Blue', hex: '#0A4CD0', oklch: 'oklch(0.48 0.22 265)', usage: '漸層中段' },
  { name: 'Sky Blue', hex: '#2D84FF', oklch: 'oklch(0.65 0.20 255)', usage: 'Hover / 互動' },
  { name: 'Light Blue', hex: '#67D6FF', oklch: 'oklch(0.82 0.15 230)', usage: '徽章 / 高亮' },
  { name: 'White Glow', hex: '#FFFFFF', oklch: 'oklch(1 0 0)', usage: '反白 / 亮面' },
  { name: 'Mist Blue', hex: '#E6F1FF', oklch: 'oklch(0.96 0.02 250)', usage: '淺底 / Hover' },
  { name: 'Cool Gray', hex: '#D6E6FF', oklch: 'oklch(0.92 0.03 250)', usage: 'Border / 分隔' },
];

const STATUS_SWATCHES: Swatch[] = [
  { name: 'Emerald', hex: '—', oklch: 'oklch(0.69 0.16 162)', usage: 'Success / 成長' },
  { name: 'Amber', hex: '—', oklch: 'oklch(0.78 0.16 70)', usage: 'Warning / 強調' },
  { name: 'Coral', hex: '—', oklch: 'oklch(0.70 0.20 25)', usage: 'Hot / Destructive' },
  { name: 'Violet', hex: '—', oklch: 'oklch(0.62 0.22 295)', usage: 'Chart 分類' },
];

const FEATURE_ICONS: Array<{ icon: LucideIcon; label: string }> = [
  { icon: Target, label: '職涯測驗' },
  { icon: Briefcase, label: '職缺推薦' },
  { icon: FileText, label: '履歷健檢' },
  { icon: BookOpen, label: '學習課程' },
  { icon: MessageSquare, label: '面試準備' },
  { icon: Map, label: '職涯地圖' },
  { icon: Bell, label: '通知訊息' },
  { icon: Award, label: '成就徽章' },
  { icon: TrendingUp, label: '個人成長' },
  { icon: Settings, label: '個人設定' },
];

export default function StyleguidePage() {
  return (
    <div className="min-h-screen pb-24">
      <PageHero
        variant="inner"
        tone="dark"
        eyebrow={<><Sparkles className="size-3.5" /> CAREER SCOPE · BRAND SYSTEM</>}
        title={<>Career Scope <span className="text-gradient-brand-hero">設計系統</span></>}
        subtitle="探索職涯方向・成就更好的你 — 品牌識別、色彩、字型、輔助視覺與元件 variant 一站檢視。"
      />

      <Container className="mt-16 space-y-24">
        {/* 01 品牌識別 */}
        <section>
          <SectionHeader eyebrow="01" title="品牌識別" subtitle="Brand Identity — Logo 各變體與淨空" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Card className="items-center justify-center gap-4 py-10">
              <Logo size={64} withWordmark />
              <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                標誌組合 / Default
              </span>
            </Card>
            <Card className="items-center justify-center gap-4 bg-brand-deep-navy py-10 text-white">
              <Logo size={64} withWordmark variant="white" />
              <span className="text-xs font-semibold uppercase tracking-widest text-white/70">
                反白版 / White on Dark
              </span>
            </Card>
            <Card className="items-center justify-center gap-4 py-10 text-foreground">
              <Logo size={64} variant="mono" />
              <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                單色版 / Monochrome
              </span>
            </Card>
          </div>
        </section>

        {/* 02 色彩系統 */}
        <section>
          <SectionHeader eyebrow="02" title="色彩系統" subtitle="Color System — 主色 + 輔色 + 狀態色" />

          <h3 className="mb-3 text-sm font-bold uppercase tracking-widest text-muted-foreground">主色 / Primary</h3>
          <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2">
            {PRIMARY_SWATCHES.map((s) => <SwatchCard key={s.name} swatch={s} size="lg" />)}
          </div>

          <h3 className="mb-3 text-sm font-bold uppercase tracking-widest text-muted-foreground">輔色 / Secondary</h3>
          <div className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
            {SECONDARY_SWATCHES.map((s) => <SwatchCard key={s.name} swatch={s} />)}
          </div>

          <h3 className="mb-3 text-sm font-bold uppercase tracking-widest text-muted-foreground">狀態色 / Status & Chart</h3>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {STATUS_SWATCHES.map((s) => <SwatchCard key={s.name} swatch={s} />)}
          </div>
        </section>

        {/* 03 字體系統 */}
        <section>
          <SectionHeader eyebrow="03" title="字體系統" subtitle="Typography — Inter + Noto Sans TC" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Card className="gap-3 p-8">
              <div className="text-xs font-bold uppercase tracking-widest text-muted-foreground">中文字體 · Noto Sans TC</div>
              <div className="text-6xl font-extrabold leading-none text-foreground">永</div>
              <div className="space-y-1 text-sm text-muted-foreground">
                <div>Bold / Medium / Regular / Light</div>
                <div className="text-foreground">探索職涯方向・成就更好的你</div>
              </div>
            </Card>
            <Card className="gap-3 p-8">
              <div className="text-xs font-bold uppercase tracking-widest text-muted-foreground">英數字體 · Inter</div>
              <div className="text-6xl font-extrabold leading-none text-foreground">Aa</div>
              <div className="space-y-1 text-sm text-muted-foreground">
                <div>Bold / Medium / Regular / Light</div>
                <div className="text-foreground tabular-nums">0123456789 · Career Scope</div>
              </div>
            </Card>
          </div>
        </section>

        {/* 04 輔助識別 */}
        <section>
          <SectionHeader eyebrow="04" title="輔助識別" subtitle="Visual Assets — 軌道 / 路徑 / 切片 / 星芒" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <VisualCard title="A. Scope Orbit" desc="定位軌道">
              <OrbitBackground tone="light" className="inset-0 size-full opacity-90" />
            </VisualCard>
            <VisualCard title="B. Star Compass" desc="星芒指引">
              <div className="absolute inset-0 flex items-center justify-center">
                <StarCompass size={120} tone="light" animated />
              </div>
            </VisualCard>
            <VisualCard title="C. Shield Fragments" desc="盾牌切片">
              <ShieldFragments tone="light" className="inset-0 size-full" />
            </VisualCard>
            <VisualCard title="D. Brand Mesh" desc="深藍漸層">
              <div className="absolute inset-0 bg-hero-dark" />
              <div className="absolute inset-0 flex items-center justify-center">
                <StarCompass size={64} tone="dark" />
              </div>
            </VisualCard>
          </div>
        </section>

        {/* 05 圖標系統 */}
        <section>
          <SectionHeader eyebrow="05" title="圖標系統" subtitle="Icon System — 對應 lucide-react" />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
            {FEATURE_ICONS.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex flex-col items-center gap-2 rounded-lg border border-border/60 bg-card p-5 transition-colors hover:border-brand-career-blue/40 hover:bg-brand-mist/40"
              >
                <div className="flex size-12 items-center justify-center rounded-(--radius) bg-brand-mist text-brand-career-blue">
                  <Icon className="size-6" />
                </div>
                <div className="text-sm font-bold text-foreground">{label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* 06 品牌應用 */}
        <section>
          <SectionHeader eyebrow="06" title="品牌應用" subtitle="Brand Applications — 卡片 / App Icon / 識別證" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {/* Business Card */}
            <div className="relative overflow-hidden rounded-lg bg-brand-deep-navy p-6 text-white shadow-xl">
              <OrbitBackground tone="dark" className="-right-20 -top-10 h-60 w-60 opacity-60" />
              <div className="relative space-y-6">
                <Logo size={36} withWordmark variant="white" />
                <div className="space-y-1 text-sm">
                  <div className="font-bold">王小明 · Product Manager</div>
                  <div className="text-white/70">hello@careerscope.com</div>
                  <div className="text-white/70">www.careerscope.com</div>
                </div>
              </div>
            </div>

            {/* App Icon */}
            <div className="flex flex-col items-center justify-center gap-4 rounded-lg border border-border/60 bg-card p-8">
              <div
                className="flex size-32 items-center justify-center rounded-[28px] shadow-glow-primary"
                style={{ backgroundImage: 'var(--gradient-hero-dark)' }}
              >
                <StarCompass size={72} tone="dark" />
              </div>
              <div className="text-xs font-bold uppercase tracking-widest text-muted-foreground">App Icon</div>
            </div>

            {/* Badge */}
            <div className="relative overflow-hidden rounded-lg border border-border/60 bg-brand-mist p-6 text-foreground">
              <ShieldFragments tone="light" className="inset-0 size-full" />
              <div className="relative flex flex-col items-center gap-3 text-center">
                <Logo size={48} variant="default" />
                <div className="space-y-1">
                  <div className="text-base font-extrabold">王小明</div>
                  <div className="text-xs text-muted-foreground">Career Scope · 職涯顧問</div>
                </div>
                <Badge variant="primary">VIP MEMBER</Badge>
              </div>
            </div>
          </div>
        </section>

        {/* 07 視覺延伸 */}
        <section>
          <SectionHeader eyebrow="07" title="視覺延伸" subtitle="Graphic Extension — Hero 樣板與背景" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <HeroSampleCard title="Orbit Background" desc="軌道背景 · 探索與廣度">
              <div className="absolute inset-0 bg-hero-dark" />
              <OrbitBackground tone="dark" className="inset-0 size-full" />
            </HeroSampleCard>
            <HeroSampleCard title="Shield Geometry" desc="盾牌幾何 · 守護與專業">
              <div className="absolute inset-0 bg-hero-dark" />
              <ShieldFragments tone="dark" className="inset-0 size-full" />
            </HeroSampleCard>
            <HeroSampleCard title="Star Guidance" desc="星芒指引 · 希望與突破">
              <div className="absolute inset-0 bg-hero-dark" />
              <div className="absolute inset-0 flex items-center justify-center">
                <StarCompass size={140} tone="dark" animated />
              </div>
            </HeroSampleCard>
            <HeroSampleCard title="Brand Mesh" desc="品牌漸層 · 主要 CTA 區塊">
              <div className="absolute inset-0" style={{ backgroundImage: 'var(--gradient-cta)' }} />
            </HeroSampleCard>
          </div>
        </section>

        {/* 元件 — 工程參考 */}
        <section>
          <SectionHeader eyebrow="UI" title="元件 Variants" subtitle="Engineering reference — Buttons / Badges / Cards" />
          <div className="space-y-6">
            <div className="flex flex-wrap gap-3">
              <Button>Primary</Button>
              <Button variant="gradient">Gradient</Button>
              <Button variant="coral">Coral</Button>
              <Button variant="emerald">Emerald</Button>
              <Button variant="amber">Amber</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="ghost">Ghost</Button>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="primary">Primary</Badge>
              <Badge variant="coral">Coral</Badge>
              <Badge variant="emerald">Emerald</Badge>
              <Badge variant="amber"><Flame /> Amber</Badge>
              <Badge variant="sky">Sky</Badge>
              <Badge variant="violet">Violet</Badge>
              <Badge variant="hot">HOT</Badge>
              <Badge variant="outline">Outline</Badge>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <Card>
                <CardHeader>
                  <Rocket className="size-7 text-primary" />
                  <CardTitle>新創獨角獸</CardTitle>
                  <CardDescription>潛力股、升遷快、分紅優渥的指標公司</CardDescription>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader>
                  <Shield className="size-7 text-emerald-brand" />
                  <CardTitle>WLB 養老聖地</CardTitle>
                  <CardDescription>準時下班、特休多、年資長</CardDescription>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader>
                  <Coffee className="size-7 text-amber-brand" />
                  <CardTitle>外商福利 Top</CardTitle>
                  <CardDescription>底薪高、彈性工作、進修補助</CardDescription>
                </CardHeader>
              </Card>
            </div>
          </div>
        </section>
      </Container>
    </div>
  );
}

function SwatchCard({ swatch, size = 'md' }: { swatch: Swatch; size?: 'md' | 'lg' }) {
  return (
    <div className="overflow-hidden rounded-lg border border-border/60 bg-card">
      <div
        className={size === 'lg' ? 'h-32' : 'h-20'}
        style={{ backgroundColor: swatch.hex !== '—' ? swatch.hex : swatch.oklch }}
      />
      <div className="space-y-1 p-3">
        <div className="text-sm font-extrabold tracking-tight text-foreground">{swatch.name}</div>
        <div className="text-[11px] font-mono tabular-nums text-muted-foreground">{swatch.hex}</div>
        <div className="text-[10px] font-mono text-muted-foreground/70 truncate">{swatch.oklch}</div>
        <div className="text-[11px] text-muted-foreground">{swatch.usage}</div>
      </div>
    </div>
  );
}

function VisualCard({ title, desc, children }: { title: string; desc: string; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-lg border border-border/60 bg-card">
      <div className="relative h-40 overflow-hidden bg-brand-mist">{children}</div>
      <div className="space-y-0.5 p-3">
        <div className="text-sm font-extrabold text-foreground">{title}</div>
        <div className="text-xs text-muted-foreground">{desc}</div>
      </div>
    </div>
  );
}

function HeroSampleCard({ title, desc, children }: { title: string; desc: string; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-lg border border-border/60 bg-card">
      <div className="relative h-48 overflow-hidden">{children}</div>
      <div className="space-y-0.5 p-4">
        <div className="text-base font-extrabold text-foreground">{title}</div>
        <div className="text-xs text-muted-foreground">{desc}</div>
      </div>
    </div>
  );
}
