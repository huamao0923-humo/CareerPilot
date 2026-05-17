import Link from 'next/link';
import { IStar, ITrending, IMessage, IBookmark } from '@/components/brand/icons';
import { cn } from '@/lib/utils';

interface ListCompany {
  id: number;
  name: string;
  industry?: string;
  overallRating?: number;
  reviewCount?: number;
  avgSalary?: number;
  salarySatisfaction?: number;
}

const LOGO_PALETTE = [
  '#0034AF',
  '#16A34A',
  '#0EA5E9',
  '#F97316',
  '#7C3AED',
  '#DB2777',
];

function logoText(name: string): string {
  const ascii = name.match(/[A-Za-z0-9]+/g);
  if (ascii && ascii[0]) return ascii[0].slice(0, 3).toUpperCase();
  return name.trim().slice(0, 2);
}

function logoTone(id: number): string {
  return LOGO_PALETTE[id % LOGO_PALETTE.length];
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
  const tone = logoTone(company.id);

  return (
    <Link
      href={`/companies/${company.id}`}
      className="card-hover group relative flex h-full flex-col gap-4 rounded-2xl border border-navy-950/8 bg-white p-5 transition"
    >
      {isHot && (
        <span className="absolute right-4 top-4 px-2 py-1 rounded-md text-[10px] font-extrabold tracking-wider text-white bg-gradient-to-r from-rose-500 to-orange-500">
          HOT
        </span>
      )}

      <div className="flex items-start gap-3">
        <div
          className="flex size-12 shrink-0 items-center justify-center rounded-xl text-[13px] font-extrabold text-white tracking-wide"
          style={{ background: tone, boxShadow: `0 10px 24px -10px ${tone}` }}
        >
          {logoText(company.name)}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-tc font-extrabold text-navy-950 text-[17px] leading-tight group-hover:text-career transition-colors">
            {company.name}
          </h3>
          {company.industry && (
            <div className="font-mono text-[11px] text-navy-950/45 mt-0.5">
              <span className="font-tc">{company.industry}</span>
            </div>
          )}
        </div>
        <button
          type="button"
          aria-label="收藏"
          onClick={(e) => e.preventDefault()}
          className="shrink-0 rounded-md p-1 text-navy-950/30 hover:bg-navy-950/5 hover:text-career"
        >
          <IBookmark size={16} />
        </button>
      </div>

      {/* Rating */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((i) => (
              <IStar
                key={i}
                size={13}
                className={i <= Math.round(rating) ? 'text-amber-400' : 'text-navy-950/15'}
              />
            ))}
          </div>
          <span className="text-sm font-extrabold text-navy-950 font-mono">
            {rating > 0 ? rating.toFixed(1) : '—'}
          </span>
          <span className="text-xs text-navy-950/55 font-tc">
            ({reviewCount.toLocaleString()} 則評論)
          </span>
        </div>
        {rank !== undefined && rank <= 3 && (
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-500 font-mono">
            #{rank}
          </span>
        )}
      </div>

      {/* Satisfaction bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
          <span className="text-navy-950/50 font-tc">薪資滿意</span>
          <span className="text-navy-950 font-mono">{satisfaction || 0}%</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-navy-950/8">
          <div
            className={cn(
              'h-full rounded-full transition-all',
              satisfaction >= 80
                ? 'bg-emerald-500'
                : satisfaction >= 60
                  ? 'bg-amber-400'
                  : satisfaction > 0
                    ? 'bg-rose-500'
                    : 'bg-navy-950/20',
            )}
            style={{ width: `${satisfaction || 0}%` }}
          />
        </div>
      </div>

      {/* Footer */}
      <div className="mt-auto flex items-end justify-between border-t border-navy-950/8 pt-3">
        <div>
          <div className="text-[10.5px] text-navy-950/45 font-tc tracking-wide">平均月薪</div>
          <div className="font-bold text-emerald-600 text-[15px] font-mono">
            {avgSalary > 0 ? `$${avgSalary.toLocaleString()}` : '—'}
          </div>
        </div>
        <div className="flex items-center gap-1 text-xs text-navy-950/50 font-mono">
          <IMessage size={12} />
          {reviewCount > 50 ? (
            <span className="flex items-center gap-0.5 text-emerald-600 font-bold">
              <ITrending size={12} /> +{Math.min(99, Math.round(reviewCount / 20))}%
            </span>
          ) : (
            reviewCount.toLocaleString()
          )}
        </div>
      </div>
    </Link>
  );
}
