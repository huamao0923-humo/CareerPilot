import Link from 'next/link';
import { Star, TrendingUp, MessageSquare, Bookmark } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface ListCompany {
  id: number;
  name: string;
  industry?: string;
  overallRating?: number;
  reviewCount?: number;
  avgSalary?: number;
  salarySatisfaction?: number; // 0-100
}

const TILE_PALETTE = [
  'from-orange-500 to-amber-500',
  'from-emerald-500 to-teal-500',
  'from-violet-500 to-purple-500',
  'from-sky-500 to-blue-500',
  'from-rose-500 to-pink-500',
  'from-indigo-500 to-violet-500',
];

function logoText(name: string): string {
  const ascii = name.match(/[A-Za-z0-9]+/g);
  if (ascii && ascii[0]) return ascii[0].slice(0, 3).toUpperCase();
  return name.trim().slice(0, 2);
}

function logoTone(id: number): string {
  return TILE_PALETTE[id % TILE_PALETTE.length];
}

export default function CompanyCard({
  company,
  rank,
}: {
  company: ListCompany;
  rank?: number;
}) {
  const rating = Number(company.overallRating) || 0;
  const reviewCount = Number(company.reviewCount) || 0;
  const avgSalary = Number(company.avgSalary) || 0;
  const satisfaction = Math.min(100, Math.max(0, Number(company.salarySatisfaction) || 0));
  const isHot = reviewCount >= 100;

  return (
    <Link
      href={`/companies/${company.id}`}
      className="group relative flex h-full flex-col gap-4 rounded-(--radius-md) border border-border/60 bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg"
    >
      {/* Top row: logo + name + bookmark */}
      <div className="flex items-start gap-3">
        <div
          className={cn(
            'flex size-12 shrink-0 items-center justify-center rounded-(--radius) bg-linear-to-br text-xs font-extrabold text-white shadow-sm',
            logoTone(company.id),
          )}
        >
          {logoText(company.name)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate font-bold leading-tight text-foreground transition-colors group-hover:text-primary">
              {company.name}
            </h3>
            {isHot && (
              <Badge variant="hot" className="px-1.5 py-0 text-[10px]">
                HOT
              </Badge>
            )}
          </div>
          {company.industry && (
            <div className="mt-1 truncate text-xs text-muted-foreground">{company.industry}</div>
          )}
        </div>
        <button
          type="button"
          aria-label="收藏"
          onClick={(e) => {
            e.preventDefault();
          }}
          className="shrink-0 rounded-md p-1 text-muted-foreground/60 transition-colors hover:bg-muted hover:text-primary"
        >
          <Bookmark className="size-4" />
        </button>
      </div>

      {/* Industry chip row (kept compact) */}
      {company.industry && (
        <div className="flex items-center gap-2">
          <Badge variant="primary" className="px-2 py-0">
            {company.industry}
          </Badge>
          {rank !== undefined && rank <= 3 && (
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-brand">
              #{rank}
            </span>
          )}
        </div>
      )}

      {/* Rating row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star
                key={i}
                className={cn(
                  'size-3.5',
                  i <= Math.round(rating)
                    ? 'fill-amber-brand text-amber-brand'
                    : 'fill-muted text-muted',
                )}
              />
            ))}
          </div>
          <span className="text-sm font-extrabold text-foreground">
            {rating > 0 ? rating.toFixed(1) : '—'}
          </span>
          <span className="text-xs text-muted-foreground">
            ({reviewCount.toLocaleString()} 則評論)
          </span>
        </div>
        {reviewCount > 50 && (
          <span className="flex items-center gap-0.5 text-xs font-bold text-emerald-brand">
            <TrendingUp className="size-3" />
            +{Math.min(99, Math.round(reviewCount / 20))}%
          </span>
        )}
      </div>

      {/* Salary satisfaction bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
          <span className="text-muted-foreground">薪資滿意</span>
          <span className="text-foreground">{satisfaction || 0}%</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
          <div
            className={cn(
              'h-full rounded-full transition-all',
              satisfaction >= 80
                ? 'bg-emerald-brand'
                : satisfaction >= 60
                  ? 'bg-amber-brand'
                  : satisfaction > 0
                    ? 'bg-coral'
                    : 'bg-muted-foreground/30',
            )}
            style={{ width: `${satisfaction || 0}%` }}
          />
        </div>
      </div>

      {/* Footer: monthly salary + reviews */}
      <div className="mt-auto flex items-end justify-between border-t border-border/60 pt-3">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            平均月薪
          </div>
          <div className="text-base font-extrabold text-emerald-brand">
            {avgSalary > 0 ? `$${avgSalary.toLocaleString()}` : '—'}
          </div>
        </div>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <MessageSquare className="size-3" />
          {reviewCount.toLocaleString()}
        </div>
      </div>
    </Link>
  );
}
