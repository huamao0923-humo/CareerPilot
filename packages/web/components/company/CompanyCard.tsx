import Link from 'next/link';
import { Star, Coins, MessageSquare, ArrowUpRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface RankCompany {
  id: number;
  name: string;
  industry?: string;
  overallRating?: number;
  reviewCount?: number;
  avgSalary?: number;
  avgBonus?: number;
}

export default function CompanyCard({ company, rank }: { company: RankCompany; rank?: number }) {
  const rating = Number(company.overallRating) || 0;
  const reviewCount = Number(company.reviewCount) || 0;
  const avgSalary = Number(company.avgSalary) || 0;
  const monthly = avgSalary > 0 ? Math.round(avgSalary).toLocaleString() : '-';

  return (
    <Link
      href={`/companies/${company.id}`}
      className="group relative flex h-full flex-col gap-4 rounded-[var(--radius-lg)] border border-border/60 bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
    >
      {rank !== undefined && rank <= 3 && (
        <div
          className={
            'absolute -left-2 -top-2 flex size-9 items-center justify-center rounded-full text-sm font-extrabold text-white shadow-md ' +
            (rank === 1
              ? 'bg-gradient-to-br from-amber-brand to-coral'
              : rank === 2
                ? 'bg-gradient-to-br from-foreground/80 to-foreground'
                : 'bg-gradient-to-br from-coral to-violet-brand')
          }
        >
          #{rank}
        </div>
      )}

      <div className="flex items-start justify-between gap-2">
        <h3 className="line-clamp-2 pr-2 font-bold leading-tight text-foreground transition-colors group-hover:text-primary">
          {company.name}
        </h3>
        {rating > 0 && (
          <div className="flex shrink-0 items-center gap-1 rounded-full bg-amber-brand/10 px-2 py-0.5">
            <Star className="size-3.5 fill-amber-brand text-amber-brand" />
            <span className="text-xs font-bold text-amber-brand">{rating.toFixed(1)}</span>
          </div>
        )}
      </div>

      {company.industry && (
        <Badge variant="primary" className="w-fit">
          {company.industry}
        </Badge>
      )}

      <div className="mt-auto flex items-end justify-between border-t border-border/60 pt-3">
        <div>
          <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            <Coins className="size-3" /> 平均月薪
          </div>
          <div className="text-base font-extrabold text-emerald-brand">${monthly}</div>
        </div>
        <div className="text-right">
          <div className="flex items-center justify-end gap-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            <MessageSquare className="size-3" /> 評論
          </div>
          <div className="text-base font-extrabold text-foreground">{reviewCount}</div>
        </div>
      </div>

      <ArrowUpRight className="absolute right-4 top-4 size-4 -translate-y-1 translate-x-1 text-muted-foreground opacity-0 transition-all group-hover:translate-x-0 group-hover:translate-y-0 group-hover:text-primary group-hover:opacity-100" />
    </Link>
  );
}
