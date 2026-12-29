import { Users } from 'lucide-react';
import type { QaAnswer, QaKind, QaQuestion } from '@careerpilot/shared';
import { ReportDialog } from '@/components/report/ReportDialog';
import { Badge } from '@/components/ui/badge';
import { formatMonth, formatYearsBand } from '@/lib/format';
import { REPORT_TARGET_LABEL } from '@/lib/qa';
import { QaForm } from './QaForm';

/** 每一則都標「網友提問」或「網友回答」，和編輯自擬的練習題分開。 */
function PostMeta({ kind, children }: { kind: QaKind; children: React.ReactNode }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
      <Badge variant="outline">
        <Users aria-hidden /> {REPORT_TARGET_LABEL[kind]}
      </Badge>
      {children}
    </p>
  );
}

export function ReaderAnswers({ answers }: { answers: QaAnswer[] }) {
  return (
    <ul className="space-y-3">
      {answers.map(({ publicId, body, workedInRole, yearsBand, publishedMonth }) => (
        <li key={publicId} className="rounded-[var(--radius)] bg-muted p-4 pb-2">
          <PostMeta kind="ANSWER">
            {workedInRole && (
              <span>
                擔任過這個職稱{yearsBand && `，年資${formatYearsBand(yearsBand)}`}（自己填的，未查證）
              </span>
            )}
            <span className="tabular-nums">{formatMonth(publishedMonth)}公開</span>
          </PostMeta>
          <p className="mt-2 leading-relaxed break-words whitespace-pre-line">{body}</p>
          <div className="flex justify-end">
            <ReportDialog targetType="ANSWER" publicId={publicId} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function ReaderQuestions({ slug, questions }: { slug: string; questions: QaQuestion[] }) {
  return (
    <ul className="space-y-4">
      {questions.map(({ publicId, body, publishedMonth, answers }) => (
        <li
          key={publicId}
          id={`question-${publicId}`}
          className="space-y-4 rounded-[var(--radius-lg)] border bg-card p-5"
        >
          <div>
            <div className="flex items-start justify-between gap-3">
              <PostMeta kind="QUESTION">
                <span className="tabular-nums">{formatMonth(publishedMonth)}公開</span>
              </PostMeta>
              <ReportDialog targetType="QUESTION" publicId={publicId} />
            </div>
            <h3 className="mt-1 font-semibold break-words">{body}</h3>
          </div>
          {answers.length > 0 ? (
            <ReaderAnswers answers={answers} />
          ) : (
            <p className="text-sm text-muted-foreground">還沒有公開的回答。</p>
          )}
          <QaForm
            slug={slug}
            answerTo={{ question: body, questionId: publicId }}
            anchor={`question-${publicId}`}
          />
        </li>
      ))}
    </ul>
  );
}
