import Link from 'next/link';
import {
  Target,
  Briefcase,
  CheckCircle2,
  XCircle,
  Clock,
  Lightbulb,
  Wallet,
  ArrowLeft,
  User as UserIcon,
} from 'lucide-react';
import { Container } from '@/components/blocks/Container';
import { Badge } from '@/components/ui/badge';
import { formatSalary } from '@/lib/salary';
import RatingBars from './RatingBars';

interface PostDetail {
  id: number;
  company: { id: number; name: string };
  jobTitle?: string;
  city?: string;
  department?: string;
  salary: number;
  salaryUnit: string;
  bonusAmount?: number;
  yearEndBonusAmount?: number;
  createdAt: string;
  interviewExperience?: string;
  workContent?: string;
  advice?: string;
  interviewDate?: string;
  startDate?: string;
  interviewStatus?: string;
  user?: { nickname: string };
  [key: string]: unknown;
}

const STATUS: Record<string, { text: string; icon: typeof CheckCircle2; tone: 'emerald' | 'coral' | 'sky' }> = {
  PASS: { text: '錄取', icon: CheckCircle2, tone: 'emerald' },
  FAIL: { text: '感謝狀', icon: XCircle, tone: 'coral' },
  PENDING: { text: '無聲卡', icon: Clock, tone: 'sky' },
};

export default function PostDetailContent({
  post,
  type,
}: {
  post: PostDetail;
  type: 'INTERVIEW' | 'WORK';
}) {
  const isInterview = type === 'INTERVIEW';
  const TypeIcon = isInterview ? Target : Briefcase;
  const typeLabel = isInterview ? '面試心得' : '職場現況';
  const content = isInterview ? post.interviewExperience : post.workContent;
  const dateField = isInterview ? post.interviewDate : post.startDate;
  const dateLabel = isInterview ? '面試日期' : '到職日期';
  const salary = formatSalary(post.salary, post.salaryUnit, post.bonusAmount, post.yearEndBonusAmount);
  const createdDate = new Date(post.createdAt).toLocaleDateString('zh-TW');
  const status = post.interviewStatus ? STATUS[post.interviewStatus] : null;

  const ratingKeys = [
    'environmentRating',
    'hrRating',
    'interviewContentRating',
    'replyEfficiencyRating',
    'futureDevelopmentRating',
    'workloadRating',
    'overtimeRating',
    'teamAtmosphereRating',
    'managerStyleRating',
  ];
  const ratings = ratingKeys.reduce<Record<string, number>>((acc, k) => {
    const v = post[k];
    if (typeof v === 'number') acc[k] = v;
    return acc;
  }, {});

  return (
    <Container size="content" className="py-10 space-y-6" as="article">
      {/* Header */}
      <header className="rounded-[var(--radius-lg)] border border-border/60 bg-card p-6">
        <div className="mb-3 flex items-center justify-between gap-2">
          <Badge variant={isInterview ? 'primary' : 'emerald'} className="gap-1">
            <TypeIcon className="size-3" /> {typeLabel}
          </Badge>
          <span className="text-xs font-medium text-muted-foreground">發布於 {createdDate}</span>
        </div>
        <Link
          href={`/companies/${post.company.id}`}
          className="mb-1 block text-2xl font-extrabold tracking-tight text-foreground transition-colors hover:text-primary md:text-3xl"
        >
          {post.company.name}
        </Link>
        <p className="text-sm font-medium text-muted-foreground">
          {post.jobTitle}
          {post.city && ` · ${post.city}`}
          {post.department && ` · ${post.department}`}
        </p>
        {dateField && (
          <p className="mt-1 text-xs text-muted-foreground">
            {dateLabel}：<span className="font-bold text-foreground">{dateField}</span>
          </p>
        )}
        {post.user?.nickname && (
          <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
            <UserIcon className="size-3" /> 分享者：
            <span className="font-bold text-foreground">{post.user.nickname}</span>
          </p>
        )}
        {status && (
          <div className="mt-3">
            <Badge variant={status.tone} className="gap-1.5">
              <status.icon className="size-3" /> {status.text}
            </Badge>
          </div>
        )}
      </header>

      {/* Salary */}
      <div className="rounded-[var(--radius-lg)] border border-emerald-brand/30 bg-emerald-brand/5 p-6">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-brand/80">
          <Wallet className="size-3.5" /> {salary.label}
        </div>
        <div className="mt-1 text-3xl font-extrabold text-emerald-brand md:text-4xl">{salary.main}</div>
        <div className="mt-1 text-sm font-medium text-emerald-brand/70">{salary.sub}</div>
        {((post.bonusAmount ?? 0) > 0 || (post.yearEndBonusAmount ?? 0) > 0) && (
          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-emerald-brand/20 pt-4">
            {(post.bonusAmount ?? 0) > 0 && (
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-brand/80">分紅</div>
                <div className="text-base font-extrabold text-emerald-brand">{post.bonusAmount} 個月</div>
              </div>
            )}
            {(post.yearEndBonusAmount ?? 0) > 0 && (
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-brand/80">年終</div>
                <div className="text-base font-extrabold text-emerald-brand">
                  {post.yearEndBonusAmount} 個月
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Content */}
      {content && (
        <section className="rounded-[var(--radius-lg)] border border-border/60 bg-card p-6">
          <h3 className="mb-3 flex items-center gap-2 text-lg font-bold text-foreground">
            <TypeIcon className="size-5 text-primary" />
            {isInterview ? '面試經驗分享' : '職場內容分享'}
          </h3>
          <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-foreground/80">
            {content}
          </p>
        </section>
      )}

      {/* Advice */}
      {post.advice && (
        <section className="rounded-[var(--radius-lg)] border border-amber-brand/30 bg-amber-brand/5 p-6">
          <h3 className="mb-3 flex items-center gap-2 text-lg font-bold text-amber-brand">
            <Lightbulb className="size-5" />
            給後人的建議
          </h3>
          <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-foreground/80">
            {post.advice}
          </p>
        </section>
      )}

      <RatingBars ratings={ratings} />

      <div className="pt-4 text-center">
        <Link
          href="/latest-news"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
        >
          <ArrowLeft className="size-4" /> 返回最新情報
        </Link>
      </div>
    </Container>
  );
}
