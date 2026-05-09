'use client';

import { BarChart3 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Ratings {
  environment?: number;
  hr?: number;
  interview?: number;
  workload?: number;
  overtime?: number;
  atmosphere?: number;
  manager?: number;
}

const LABELS: Record<keyof Ratings, string> = {
  environment: '工作環境',
  hr: 'HR 態度',
  interview: '面試專業度',
  workload: '工作負荷',
  overtime: '加班頻率',
  atmosphere: '團隊氣氛',
  manager: '主管風格',
};

export default function CompanyRadarChart({ ratings }: { ratings?: Ratings }) {
  if (!ratings) return null;
  const entries = Object.entries(ratings).filter(([, v]) => Number(v) > 0) as [
    keyof Ratings,
    number,
  ][];

  return (
    <div className="rounded-[var(--radius-lg)] border border-border/60 bg-card p-6">
      <h3 className="mb-5 flex items-center gap-2 text-lg font-bold text-foreground">
        <BarChart3 className="size-5 text-primary" />
        多維度評分
      </h3>

      {entries.length === 0 ? (
        <p className="text-center text-sm text-muted-foreground">評分資料不足</p>
      ) : (
        <div className="space-y-3.5">
          {entries.map(([key, value]) => {
            const v = Number(value);
            const pct = (v / 5) * 100;
            const tone = v >= 4 ? 'bg-emerald-brand' : v >= 3 ? 'bg-amber-brand' : 'bg-coral';
            return (
              <div key={key}>
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-sm font-semibold text-foreground/80">{LABELS[key]}</span>
                  <span className="text-sm font-extrabold text-foreground tabular-nums">
                    {v.toFixed(1)}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn('h-full rounded-full transition-all duration-700', tone)}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
