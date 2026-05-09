import Link from 'next/link';
import { Target, Briefcase, MapPin, ArrowUpRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { formatSalary, truncateContent } from '@/lib/salary';

interface Post {
  id: number;
  type: 'INTERVIEW' | 'WORK';
  company: { id: number; name: string };
  jobTitle: string;
  city: string;
  salary: number;
  salaryUnit: string;
  bonusAmount?: number;
  yearEndBonusAmount?: number;
  createdAt: string;
  interviewExperience?: string;
  workContent?: string;
}

export default function PostCard({ post }: { post: Post }) {
  const isInterview = post.type === 'INTERVIEW';
  const href = isInterview ? `/interviews/${post.id}` : `/work-shares/${post.id}`;
  const TypeIcon = isInterview ? Target : Briefcase;
  const typeLabel = isInterview ? '面試心得' : '職場現況';
  const content = isInterview ? post.interviewExperience : post.workContent;
  const salary = formatSalary(post.salary, post.salaryUnit, post.bonusAmount, post.yearEndBonusAmount);
  const date = new Date(post.createdAt).toLocaleDateString('zh-TW', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });

  return (
    <Link
      href={href}
      className="group relative flex flex-col gap-3 rounded-[var(--radius-lg)] border border-border/60 bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
    >
      <div className="flex items-center justify-between gap-2">
        <Badge variant={isInterview ? 'primary' : 'emerald'} className="gap-1">
          <TypeIcon className="size-3" /> {typeLabel}
        </Badge>
        <span className="text-xs font-medium text-muted-foreground">{date}</span>
      </div>

      <div className="space-y-1">
        <h3 className="truncate text-lg font-bold tracking-tight text-foreground transition-colors group-hover:text-primary">
          {post.company.name}
        </h3>
        <p className="flex items-center gap-1.5 truncate text-sm text-muted-foreground">
          <span className="truncate font-medium">{post.jobTitle}</span>
          {post.city && (
            <>
              <span className="opacity-50">·</span>
              <span className="inline-flex items-center gap-0.5">
                <MapPin className="size-3" />
                {post.city}
              </span>
            </>
          )}
        </p>
      </div>

      <div className="rounded-[var(--radius)] bg-emerald-brand/10 p-3">
        <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-brand/80">
          {salary.label}
        </div>
        <div className="text-base font-extrabold text-emerald-brand">{salary.main}</div>
        <div className="text-[11px] font-medium text-emerald-brand/70">{salary.sub}</div>
      </div>

      {content && (
        <p className="line-clamp-3 text-xs leading-relaxed text-muted-foreground">
          {truncateContent(content, 120)}
        </p>
      )}

      <ArrowUpRight className="absolute right-4 top-4 size-4 -translate-y-1 translate-x-1 text-muted-foreground opacity-0 transition-all group-hover:translate-x-0 group-hover:translate-y-0 group-hover:text-primary group-hover:opacity-100" />
    </Link>
  );
}
