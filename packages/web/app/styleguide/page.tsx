import { Sparkles, Rocket, Shield, Coins, Coffee, Globe, Star, Flame, Inbox } from 'lucide-react';
import { Container } from '@/components/blocks/Container';
import { PageHero } from '@/components/blocks/PageHero';
import { SectionHeader } from '@/components/blocks/SectionHeader';
import { StatCard } from '@/components/blocks/StatCard';
import { EmptyState } from '@/components/blocks/EmptyState';
import { TagPill } from '@/components/blocks/TagPill';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export const metadata = { title: 'Styleguide' };

export default function StyleguidePage() {
  return (
    <div className="min-h-screen pb-24">
      <PageHero
        eyebrow={<><Sparkles className="size-3.5" /> DESIGN SYSTEM</>}
        title={<>活力品牌 <span className="text-gradient-brand">設計系統</span></>}
        subtitle="集中檢視所有 design token、元件 variant 與互動狀態"
      />

      <Container className="mt-12 space-y-16">
        <section>
          <SectionHeader eyebrow="01" title="按鈕 Variants" subtitle="Button 多色系與尺寸" />
          <div className="flex flex-wrap gap-3">
            <Button>Primary</Button>
            <Button variant="gradient">Gradient</Button>
            <Button variant="coral">Coral</Button>
            <Button variant="emerald">Emerald</Button>
            <Button variant="amber">Amber</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="link">Link</Button>
            <Button variant="destructive">Destructive</Button>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button size="sm">Small</Button>
            <Button>Default</Button>
            <Button size="lg">Large</Button>
            <Button size="xl">XL CTA</Button>
            <Button size="icon" variant="outline"><Sparkles /></Button>
          </div>
        </section>

        <section>
          <SectionHeader eyebrow="02" title="Badge / TagPill" />
          <div className="flex flex-wrap gap-2">
            <Badge>Default</Badge>
            <Badge variant="primary">Primary</Badge>
            <Badge variant="coral">Coral</Badge>
            <Badge variant="emerald">Emerald</Badge>
            <Badge variant="amber"><Flame /> Hot</Badge>
            <Badge variant="sky">Sky</Badge>
            <Badge variant="violet">Violet</Badge>
            <Badge variant="hot">HOT</Badge>
            <Badge variant="outline">Outline</Badge>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <TagPill tone="primary">#台積電</TagPill>
            <TagPill tone="coral">#遠端工作</TagPill>
            <TagPill tone="emerald">#分紅</TagPill>
            <TagPill tone="amber">#外派機會</TagPill>
            <TagPill tone="sky">#軟體工程師</TagPill>
            <TagPill tone="violet">#不加班</TagPill>
          </div>
        </section>

        <section>
          <SectionHeader eyebrow="03" title="StatCard" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard label="總公司數" value="5,200+" tone="primary" icon={<Globe />} hint="涵蓋 12 大產業" />
            <StatCard label="評論總量" value="12,438" tone="coral" icon={<Sparkles />} />
            <StatCard label="平均薪資" value="$48k" tone="emerald" icon={<Coins />} />
            <StatCard label="本週新增" value="+128" tone="amber" icon={<Flame />} />
          </div>
        </section>

        <section>
          <SectionHeader eyebrow="04" title="Card" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
        </section>

        <section>
          <SectionHeader eyebrow="05" title="表單元素" />
          <div className="grid gap-4 max-w-md">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="you@example.com" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pwd">密碼</Label>
              <Input id="pwd" type="password" placeholder="•••••••" />
            </div>
            <Button variant="gradient" size="lg">登入</Button>
          </div>
        </section>

        <section>
          <SectionHeader eyebrow="06" title="EmptyState" />
          <EmptyState
            icon={<Inbox />}
            title="此分類暫無公司資料"
            description="試著清除篩選條件或瀏覽其他產業"
            action={<Button variant="outline">清除篩選</Button>}
          />
        </section>

        <section>
          <SectionHeader eyebrow="07" title="評分顯示" />
          <div className="flex items-center gap-2 rounded-full bg-amber-brand/10 px-3 py-1.5 w-fit">
            <Star className="size-4 fill-amber-brand text-amber-brand" />
            <span className="text-sm font-bold text-amber-brand">4.8</span>
          </div>
        </section>
      </Container>
    </div>
  );
}
