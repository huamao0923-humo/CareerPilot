'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { TrendingUp, Crosshair, Star, Sparkles, Building2, Coins } from 'lucide-react';
import { Container } from '@/components/blocks/Container';
import { PageHero } from '@/components/blocks/PageHero';
import { StatCard } from '@/components/blocks/StatCard';
import { SectionHeader } from '@/components/blocks/SectionHeader';
import { EmptyState } from '@/components/blocks/EmptyState';
import { Badge } from '@/components/ui/badge';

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
}: {
  initialIndustry: IndustryData[];
  initialScatter: ScatterPoint[];
}) {
  const [selectedIndustry, setSelectedIndustry] = useState<string>('');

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

  return (
    <main className="min-h-screen pb-20">
      <PageHero
        variant="inner"
        eyebrow={<><TrendingUp className="size-3.5" /> DATA INSIGHTS</>}
        title={<>薪資<span className="text-gradient-brand">數據透視</span></>}
        subtitle="用大數據找到真正願意給高薪的伯樂"
      />

      <Container className="py-10 space-y-10">
        {/* KPI 條 */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          <StatCard label="收錄公司" value={totalCompanies.toLocaleString()} tone="primary" icon={<Building2 />} />
          <StatCard label="平均月薪" value={`$${avgSalary}`} tone="emerald" icon={<Coins />} />
          <StatCard label="涵蓋產業" value={totalIndustries} tone="amber" icon={<Sparkles />} />
          <StatCard label="榜首產業" value={topIndustry} tone="coral" icon={<TrendingUp />} hint="平均薪資最高" />
        </div>

        {/* 產業薪資排行 */}
        <section className="rounded-[var(--radius-lg)] border border-border/60 bg-card p-6 md:p-8">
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
                        className="h-full rounded-full bg-gradient-to-r from-emerald-brand to-primary transition-[width] duration-700"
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
        <section className="rounded-[var(--radius-lg)] border border-border/60 bg-card p-6 md:p-8">
          <SectionHeader
            icon={<Crosshair />}
            title="公司分佈"
            subtitle="點擊公司查看詳情"
            action={
              <select
                value={selectedIndustry}
                onChange={(e) => setSelectedIndustry(e.target.value)}
                className="h-10 rounded-[var(--radius)] border border-border bg-card px-4 text-sm font-medium text-foreground outline-none transition-colors focus:border-primary"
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
                  className="group flex flex-col gap-1 rounded-[var(--radius-md)] border border-border/60 bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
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
    </main>
  );
}
