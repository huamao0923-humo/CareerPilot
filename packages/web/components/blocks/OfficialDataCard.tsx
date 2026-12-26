import * as React from 'react';
import { Landmark } from 'lucide-react';
import { OFFICIAL_SOURCES, type OfficialSource } from '@/lib/sources';
import { cn } from '@/lib/utils';

interface OfficialDataCardProps {
  label: React.ReactNode;
  /** 已格式化的數字；沒有資料時傳「無資料」 */
  value: React.ReactNode;
  /** 西元年 */
  year: number;
  source: OfficialSource;
  /** 適用範圍，例如「全公司非主管全時員工，不分職務」 */
  scope: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

/** 政府公開數字。year、source、scope 都是必填，避免出現沒有出處的數字。 */
export function OfficialDataCard({
  label,
  value,
  year,
  source,
  scope,
  children,
  className,
}: OfficialDataCardProps) {
  return (
    <div className={cn('data-panel relative flex flex-col rounded-[var(--radius-lg)] border bg-card p-5 before:absolute before:inset-y-5 before:left-0 before:w-1 before:rounded-r-full before:bg-hall', className)}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-muted-foreground">{label}</p>
        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-muted-foreground">
          <Landmark aria-hidden className="size-3.5" /> 政府資料
        </span>
      </div>
      <p className="mt-2 text-2xl font-extrabold tracking-tight tabular-nums text-heading">{value}</p>
      <p className="mt-1.5 text-sm text-muted-foreground">{scope}</p>
      {children}
      <div className="mt-auto pt-4">
        <OfficialSourceNote year={year} sources={[source]} />
      </div>
    </div>
  );
}

/** 表格、列表等不適合用卡片時，放在旁邊的來源標示。 */
export function OfficialSourceNote({
  year,
  sources,
}: {
  year: number;
  sources: OfficialSource[];
}) {
  return (
    <p className="text-xs text-muted-foreground">
      <span className="tabular-nums">{year}</span> 年資料，來源：
      {sources.map((source, index) => (
        <React.Fragment key={source}>
          {index > 0 && '、'}
          <a
            href={OFFICIAL_SOURCES[source].href}
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-2 hover:text-foreground"
          >
            {OFFICIAL_SOURCES[source].name}
          </a>
        </React.Fragment>
      ))}
    </p>
  );
}
