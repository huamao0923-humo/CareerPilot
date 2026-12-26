import Link from 'next/link';
import type { InterviewListItem, InterviewResult } from '@careerpilot/shared';
import { Badge } from '@/components/ui/badge';
import { formatPeriod, formatPreview } from '@/lib/format';
import { INTERVIEW_RESULT_LABEL } from '@/lib/labels';

/** 放在 <ul> 裡；整張卡片可點，連結文字只有公司與職稱（職稱未公開時用職務名稱）。公司頁不重複公司名稱。 */
export function InterviewCard({
  interview,
  hideCompany,
}: {
  interview: InterviewListItem;
  hideCompany?: boolean;
}) {
  const { publicId, company, role, jobTitle, city, interviewPeriod, difficulty, questionCount } = interview;
  return (
    <li className="relative rounded-[var(--radius-lg)] card-hover border bg-card p-5 hover:border-primary">
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 break-words">
          <Link
            href={`/interview/${publicId}`}
            className="outline-none after:absolute after:inset-0 after:rounded-[var(--radius-lg)] focus-visible:after:ring-2 focus-visible:after:ring-ring"
          >
            {!hideCompany && <span className="block text-sm text-muted-foreground">{company.name}</span>}
            <span className="mt-0.5 block font-semibold">{jobTitle ?? role.name}</span>
          </Link>
        </h3>
        <div className="flex shrink-0 flex-wrap justify-end gap-1.5">
          {interview.disputed && <Badge variant="warning">涉及爭議</Badge>}
          <ResultBadge result={interview.result} />
        </div>
      </div>
      <p className="mt-3 line-clamp-2 text-sm leading-relaxed break-words">{formatPreview(interview.preview)}</p>
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm tabular-nums text-muted-foreground">
        {jobTitle && <span>{role.name}</span>}
        <span>{formatPeriod(interviewPeriod)}面試</span>
        {city && <span>{city}</span>}
        <span>難度 {difficulty} / 5</span>
        {questionCount > 0 && <span>{questionCount} 題考題</span>}
      </p>
    </li>
  );
}

export function ResultBadge({ result }: { result: InterviewResult }) {
  return (
    <Badge variant={result === 'OFFER' ? 'success' : 'secondary'}>{INTERVIEW_RESULT_LABEL[result]}</Badge>
  );
}
