import { AlertTriangle } from 'lucide-react';
import type { HiringGuide } from '@careerpilot/shared';
import { ExternalLink } from '@/components/blocks/ExternalLink';
import { SectionHeader } from '@/components/blocks/SectionHeader';
import { EditorialBadge } from '@/components/editorial/EditorialBadge';
import { Badge } from '@/components/ui/badge';
import { isOutdated } from '@/lib/editorial';
import { formatDate, formatMonth } from '@/lib/format';

export function HiringGuides({ guides }: { guides: HiringGuide[] }) {
  if (guides.length === 0) return null;
  return (
    <section>
      <SectionHeader
        title="招募流程"
        description="編輯依公開說明整理，不是網友投稿，也不計入面試篇數、難度與錄取比例。"
        action={<EditorialBadge />}
      />
      <ul className="grid items-start gap-4 lg:grid-cols-2">
        {guides.map((guide) => (
          <GuideCard key={guide.audience} guide={guide} />
        ))}
      </ul>
    </section>
  );
}

function GuideCard({ guide }: { guide: HiringGuide }) {
  const { audience, steps, assessments, replyTime, summary, caution, sourceUrl, sourceDate, verifiedAt } = guide;
  return (
    <li className="min-w-0 rounded-[var(--radius-lg)] border bg-card p-5 lg:only:col-span-2">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="min-w-0 font-semibold break-words">{audience}</h3>
        {isOutdated(verifiedAt) && <Badge variant="warning">可能過時</Badge>}
      </div>
      <ol className="mt-4 grid gap-2 sm:flex sm:flex-wrap sm:gap-x-5">
        {steps.map((step, index) => (
          <li key={index} className="flex min-w-0 items-start gap-2">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent text-xs font-bold tabular-nums text-accent-foreground">
              {index + 1}
            </span>
            {step}
          </li>
        ))}
      </ol>
      <p className="mt-4 max-w-3xl text-sm leading-relaxed break-words">{summary}</p>
      {(assessments.length > 0 || replyTime) && (
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          {assessments.length > 0 && (
            <div>
              <dt className="text-muted-foreground">測驗</dt>
              <dd className="mt-0.5">{assessments.join('、')}</dd>
            </div>
          )}
          {replyTime && (
            <div>
              <dt className="text-muted-foreground">回覆時間</dt>
              <dd className="mt-0.5">{replyTime}</dd>
            </div>
          )}
        </dl>
      )}
      {caution && (
        <p className="mt-4 flex items-start gap-2 rounded-[var(--radius)] bg-warning-soft p-3 text-sm leading-relaxed text-warning">
          <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span className="min-w-0 break-words">{caution}</span>
        </p>
      )}
      <p className="mt-4 border-t pt-3 text-xs leading-relaxed text-muted-foreground">
        來源：
        <ExternalLink href={sourceUrl} className="underline underline-offset-2 hover:text-foreground">
          {guide.sourcePublisher}
        </ExternalLink>
        {sourceDate && `（${sourceDate.length === 7 ? formatMonth(sourceDate) : formatDate(sourceDate)}）`}。
        {formatDate(verifiedAt)} 查證。
      </p>
    </li>
  );
}
