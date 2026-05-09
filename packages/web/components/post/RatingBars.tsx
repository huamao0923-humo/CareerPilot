import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface RatingMap {
  [key: string]: number | undefined;
}

const LABELS: Record<string, string> = {
  environmentRating: '公司環境',
  hrRating: 'HR 態度',
  interviewContentRating: '面試專業度',
  replyEfficiencyRating: '回覆效率',
  futureDevelopmentRating: '未來發展性',
  workloadRating: '工作負荷（反向）',
  overtimeRating: '加班頻率（反向）',
  teamAtmosphereRating: '團隊氣氛',
  managerStyleRating: '主管風格',
};

export default function RatingBars({ ratings }: { ratings: RatingMap }) {
  const entries = Object.entries(ratings).filter(
    ([, v]) => v !== undefined && v !== null && Number(v) > 0
  );
  if (entries.length === 0) return null;

  return (
    <div className="rounded-[var(--radius-lg)] border border-border/60 bg-card p-6">
      <h3 className="mb-5 flex items-center gap-2 text-lg font-bold text-foreground">
        <Star className="size-5 fill-amber-brand text-amber-brand" />
        評分
      </h3>
      <div className="space-y-3.5">
        {entries.map(([key, value]) => {
          const v = Number(value);
          const pct = (v / 5) * 100;
          const tone = v >= 4 ? 'bg-emerald-brand' : v >= 3 ? 'bg-amber-brand' : 'bg-coral';
          return (
            <div key={key}>
              <div className="mb-1 flex justify-between">
                <span className="text-sm font-semibold text-foreground/80">{LABELS[key] ?? key}</span>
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
    </div>
  );
}
