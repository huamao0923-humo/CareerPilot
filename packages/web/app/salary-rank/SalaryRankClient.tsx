'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  TrendingUp,
  Crosshair,
  Star,
  Sparkles,
  Building2,
  Coins,
  MapPin,
  Briefcase,
  Target,
  ArrowRight,
} from 'lucide-react';
import { Container } from '@/components/blocks/Container';
import { StatCard } from '@/components/blocks/StatCard';
import { Eyebrow } from '@/components/brand/Brand';
import { OrbitRings, StarCompass } from '@/components/brand/icons';
import { SectionHeader } from '@/components/blocks/SectionHeader';
import { EmptyState } from '@/components/blocks/EmptyState';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from '@/components/ui/sheet';
import TaiwanMap3D, { type MapDatum } from '@/components/charts/TaiwanMap3D';

interface IndustryData {
  name: string;
  salary: number;
  count: number;
}
interface ScatterPoint {
  name: string;
  shortName?: string;
  companyId: number;
  industry: string;
  x: number;
  y: number;
  z: number;
}

export default function SalaryRankClient({
  initialIndustry,
  initialScatter,
  initialMap,
}: {
  initialIndustry: IndustryData[];
  initialScatter: ScatterPoint[];
  initialMap: MapDatum[];
}) {
  const [selectedIndustry, setSelectedIndustry] = useState<string>('');
  const [selectedCity, setSelectedCity] = useState<MapDatum | null>(null);

  const industries = useMemo(() => {
    const set = new Set(initialScatter.map((p) => p.industry).filter(Boolean));
    return Array.from(set).sort();
  }, [initialScatter]);

  const filteredScatter = useMemo(() => {
    if (!selectedIndustry) return initialScatter;
    return initialScatter.filter((p) => p.industry === selectedIndustry);
  }, [selectedIndustry, initialScatter]);

  const maxSalary = Math.max(...initialIndustry.map((i) => i.salary), 1);

  const totalCompanies = initialScatter.length;
  const avgSalary = initialScatter.length
    ? Math.round(initialScatter.reduce((acc, p) => acc + p.x, 0) / initialScatter.length).toLocaleString()
    : '-';
  const topIndustry = initialIndustry[0]?.name ?? '-';
  const totalIndustries = industries.length;

  // 全台統計（給地圖區用）
  const platformCities = initialMap.filter((m) => m.sourceType === 'PLATFORM').length;
  const totalRealPosts = initialMap.reduce((acc, m) => acc + m.realPostCount, 0);

  return (
    <main className="min-h-screen pb-20 bg-[#F4F7FC]">
      <section className="relative hero-bg noise overflow-hidden">
        <OrbitRings tone="#67D6FF" />
        <div aria-hidden className="absolute -right-32 top-1/2 -translate-y-1/2 pointer-events-none">
          <StarCompass size={600} opacity={0.12} />
        </div>
        <div className="relative max-w-[1280px] mx-auto px-5 md:px-8 pt-14 md:pt-20 pb-12 md:pb-16 text-center">
          <Eyebrow icon={<TrendingUp className="size-3.5 text-sky2-300" />}>
            <span className="font-tc">DATA INSIGHTS · 數據透視</span>
          </Eyebrow>
          <h1
            className="font-extrabold mt-6 text-white text-[36px] md:text-[56px]"
            style={{ lineHeight: 1.1, letterSpacing: '-0.02em' }}
          >
            <span className="font-tc">薪資 </span>
            <span className="text-gradient-hero font-tc">數據透視</span>
          </h1>
          <p className="font-tc mt-4 mx-auto text-white/70 max-w-[640px] text-base md:text-[17px]">
            用大數據找到真正願意給高薪的伯樂。
          </p>
        </div>
      </section>

      <Container className="py-10 space-y-10">
        {/* KPI 條 */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          <StatCard label="收錄公司" value={totalCompanies.toLocaleString()} tone="primary" icon={<Building2 />} />
          <StatCard label="平均月薪" value={`$${avgSalary}`} tone="emerald" icon={<Coins />} />
          <StatCard label="涵蓋產業" value={totalIndustries} tone="amber" icon={<Sparkles />} />
          <StatCard label="榜首產業" value={topIndustry} tone="coral" icon={<TrendingUp />} hint="平均薪資最高" />
        </div>

        {/* 全台 3D 熱力圖 */}
        <section className="rounded-lg border border-border/60 bg-card p-6 md:p-8">
          <SectionHeader
            icon={<MapPin />}
            title="全台職場熱力圖"
            subtitle={`覆蓋 ${initialMap.length} 縣市 · 站內實測 ${platformCities} 個地區 · 累積 ${totalRealPosts} 篇情報`}
            action={
              <span className="hidden text-xs font-medium text-muted-foreground md:inline">
                點擊縣市查看細節
              </span>
            }
          />
          {initialMap.length === 0 ? (
            <EmptyState variant="plain" title="尚無地圖資料" />
          ) : (
            <TaiwanMap3D data={initialMap} onCityClick={setSelectedCity} />
          )}
        </section>

        {/* 產業薪資排行 */}
        <section className="rounded-lg border border-border/60 bg-card p-6 md:p-8">
          <SectionHeader icon={<TrendingUp />} title="產業薪資排行" subtitle="平均月薪由高到低排序" />
          {initialIndustry.length === 0 ? (
            <EmptyState variant="plain" title="暫無資料" />
          ) : (
            <div className="space-y-4">
              {initialIndustry.slice(0, 10).map((item, idx) => {
                const pct = (item.salary / maxSalary) * 100;
                return (
                  <div key={item.name}>
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="flex items-center gap-2 text-sm font-bold text-foreground">
                        <span className="inline-flex size-6 items-center justify-center rounded-full bg-primary/10 text-xs font-extrabold text-primary">
                          {idx + 1}
                        </span>
                        {item.name}
                      </span>
                      <span className="text-sm font-extrabold text-emerald-brand tabular-nums">
                        ${item.salary.toLocaleString()}
                        <span className="ml-1 text-xs font-medium text-muted-foreground">
                          ({item.count} 筆)
                        </span>
                      </span>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-linear-to-r from-emerald-brand to-primary transition-[width] duration-700"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* 公司散佈 */}
        <section className="rounded-lg border border-border/60 bg-card p-6 md:p-8">
          <SectionHeader
            icon={<Crosshair />}
            title="公司分佈"
            subtitle="點擊公司查看詳情"
            action={
              <select
                value={selectedIndustry}
                onChange={(e) => setSelectedIndustry(e.target.value)}
                className="h-10 rounded-(--radius) border border-border bg-card px-4 text-sm font-medium text-foreground outline-none transition-colors focus:border-primary"
              >
                <option value="">全部產業</option>
                {industries.map((i) => (
                  <option key={i} value={i}>
                    {i}
                  </option>
                ))}
              </select>
            }
          />

          {filteredScatter.length === 0 ? (
            <EmptyState variant="plain" title="暫無資料" />
          ) : (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
              {filteredScatter.slice(0, 40).map((p) => (
                <Link
                  key={p.companyId}
                  href={`/companies/${p.companyId}`}
                  className="group flex flex-col gap-1 rounded-(--radius-md) border border-border/60 bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
                >
                  <div className="truncate text-sm font-bold text-foreground transition-colors group-hover:text-primary">
                    {p.shortName ?? p.name}
                  </div>
                  <Badge variant="primary" className="w-fit text-[10px]">
                    {p.industry}
                  </Badge>
                  <div className="mt-2 text-base font-extrabold text-emerald-brand tabular-nums">
                    ${p.x.toLocaleString()}
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="size-3 fill-amber-brand text-amber-brand" />
                    <span className="text-xs font-bold text-foreground">{p.y.toFixed(1)}</span>
                    <span className="ml-auto text-[10px] text-muted-foreground">輕鬆度</span>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {filteredScatter.length > 40 && (
            <p className="mt-4 text-center text-xs text-muted-foreground">
              顯示前 40 筆，共 {filteredScatter.length} 筆
            </p>
          )}
        </section>
      </Container>

      {/* 縣市詳情 Drawer */}
      <Sheet open={!!selectedCity} onOpenChange={(o) => !o && setSelectedCity(null)}>
        <SheetContent side="right" className="overflow-y-auto sm:max-w-md">
          {selectedCity && (
            <>
              <SheetHeader>
                <div className="flex items-center gap-2">
                  <div className="flex size-10 items-center justify-center rounded-(--radius) bg-primary/10 text-primary">
                    <MapPin className="size-5" />
                  </div>
                  <div className="flex-1">
                    <SheetTitle className="flex items-center gap-2 text-xl">
                      {selectedCity.name}
                      {selectedCity.sourceType === 'PLATFORM' ? (
                        <Badge variant="emerald" className="text-[10px]">
                          站內實測
                        </Badge>
                      ) : (
                        <Badge variant="primary" className="text-[10px]">
                          官方數據
                        </Badge>
                      )}
                    </SheetTitle>
                    <SheetDescription>{selectedCity.dominantIndustry}</SheetDescription>
                  </div>
                </div>
              </SheetHeader>

              <div className="space-y-4 px-6">
                {/* 主要薪資指標 */}
                <div className="rounded-lg bg-linear-to-br from-emerald-brand/15 to-primary/10 p-5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-brand/80">
                    平均年薪
                  </div>
                  <div className="mt-1 text-4xl font-extrabold text-emerald-brand tabular-nums">
                    ${selectedCity.avgSalary}
                    <span className="ml-1 text-base font-bold">k</span>
                  </div>
                  <div className="mt-1 text-xs font-medium text-muted-foreground">
                    ≈ 月薪 ${Math.round(selectedCity.avgSalaryRaw / 14).toLocaleString()}
                  </div>
                </div>

                {/* 站內情報拆解 */}
                {selectedCity.sourceType === 'PLATFORM' ? (
                  <div className="grid grid-cols-2 gap-3">
                    <DetailCard
                      icon={<Target className="size-4" />}
                      label="面試心得"
                      value={selectedCity.interviewCount ?? 0}
                      tone="violet"
                    />
                    <DetailCard
                      icon={<Briefcase className="size-4" />}
                      label="職場分享"
                      value={selectedCity.workCount ?? 0}
                      tone="emerald"
                    />
                  </div>
                ) : (
                  <div className="rounded-(--radius) border border-dashed border-border/80 bg-muted/30 p-4 text-center">
                    <p className="text-sm font-bold text-foreground">尚未有站內貼文</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      目前顯示為官方平均資料，貢獻第一筆讓社群更精準
                    </p>
                  </div>
                )}

                {/* 熱度 */}
                <div className="flex items-center justify-between rounded-(--radius) border border-border/60 bg-card p-4">
                  <div>
                    <div className="text-xs font-medium text-muted-foreground">熱度指數</div>
                    <div className="mt-0.5 text-lg font-extrabold tabular-nums text-foreground">
                      {selectedCity.companyCount.toLocaleString()}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-medium text-muted-foreground">總情報數</div>
                    <div className="mt-0.5 text-lg font-extrabold tabular-nums text-foreground">
                      {selectedCity.realPostCount}
                    </div>
                  </div>
                </div>
              </div>

              <SheetFooter>
                <Button asChild className="w-full">
                  <Link href={`/create-post?city=${encodeURIComponent(selectedCity.name)}`}>
                    貢獻 {selectedCity.name} 情報
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" className="w-full">
                  <Link href="/companies">瀏覽公司榜</Link>
                </Button>
              </SheetFooter>
            </>
          )}
        </SheetContent>
      </Sheet>
    </main>
  );
}

function DetailCard({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  tone: 'violet' | 'emerald';
}) {
  return (
    <div className="rounded-(--radius) border border-border/60 bg-card p-4">
      <div
        className={`mb-2 inline-flex size-8 items-center justify-center rounded-full ${
          tone === 'violet'
            ? 'bg-violet-brand/15 text-violet-brand'
            : 'bg-emerald-brand/15 text-emerald-brand'
        }`}
      >
        {icon}
      </div>
      <div className="text-[11px] font-medium text-muted-foreground">{label}</div>
      <div className="mt-0.5 text-2xl font-extrabold tabular-nums text-foreground">{value}</div>
    </div>
  );
}
