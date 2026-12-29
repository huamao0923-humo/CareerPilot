'use client';

import { useId, useRef, useState } from 'react';
import type { AdminSubmission, ModerationAction } from '@careerpilot/shared';
import { FormError } from '@/components/blocks/FormError';
import { Facts, SubmissionContent } from '@/components/submission/SubmissionContent';
import { SubmissionStatusBadge } from '@/components/submission/SubmissionStatusBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { api } from '@/lib/api';
import { readableError } from '@/lib/api-error';
import { formatDate } from '@/lib/format';
import { AuthorSuspension } from './AuthorSuspension';

export interface ReviewState {
  busy: boolean;
  onDone: (message: string) => void;
}

export function SubmissionReview({
  submission,
  ...state
}: ReviewState & { submission: AdminSubmission }) {
  const { company, role, jobTitle } = submission;
  return (
    <article className="rounded-[var(--radius)] border bg-card">
      <header className="border-b p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <SubmissionStatusBadge status={submission.status} />
          {submission.disputed && <Badge variant="warning">涉及爭議</Badge>}
          {submission.openReports > 0 && (
            <Badge variant="destructive">{submission.openReports} 件待處理檢舉</Badge>
          )}
          {submission.isNewCompany && <Badge variant="accent">投稿者新增的公司</Badge>}
        </div>
        <h2 className="mt-2 break-words text-lg font-bold">
          {company.name}　{jobTitle}
        </h2>
        {submission.isNewCompany && submission.status === 'PENDING' && (
          <p className="mt-1 text-sm text-muted-foreground">通過後，這個公司名稱會出現在搜尋與列表，請先確認名稱正確。</p>
        )}
        <Facts
          items={[
            ['投稿編號', submission.id],
            ['職稱分類', role.name],
            ['工作地點', submission.city ?? '未填'],
            ['送出日期', formatDate(submission.createdAt)],
            ['同一作者的投稿', `${submission.authorSubmissionCount} 篇（含已刪除）`],
            ['作者確認', confirmationStatus(submission)],
          ]}
        />
        {submission.moderationNote && (
          <p className="mt-3 whitespace-pre-wrap break-words rounded-[var(--radius-sm)] bg-muted p-3 text-sm">
            <span className="font-semibold">目前的說明：</span>
            {submission.moderationNote}
          </p>
        )}
      </header>
      <div className="p-4">
        <SubmissionContent interview={submission.interview} salary={submission.salary} />
      </div>
      <ModerationForm submission={submission} {...state} />
      <AuthorSuspension
        target={{ targetType: 'SUBMISSION', id: submission.id }}
        suspended={submission.authorSuspended}
        {...state}
      />
    </article>
  );
}

function confirmationStatus({ needsConfirmation, authorConfirmedAt }: AdminSubmission): string {
  if (needsConfirmation) return '等待作者確認';
  return authorConfirmedAt ? `${formatDate(authorConfirmedAt)} 已確認` : '未要求';
}

interface ActionConfig {
  action: ModerationAction['action'];
  label: string;
  /** 完成後的提示 */
  done: string;
  needsNote?: boolean;
  variant?: 'default' | 'destructive' | 'outline';
}

/** 依 docs/SPEC.md「審核」列出目前狀態可以做的動作。 */
function availableActions({ status, disputed }: AdminSubmission): ActionConfig[] {
  if (status === 'REJECTED') return [];
  return [
    ...(status === 'PENDING'
      ? ([
          { action: 'APPROVE', label: '通過', done: '已通過' },
          { action: 'REJECT', label: '退回', done: '已退回', needsNote: true, variant: 'destructive' },
        ] as const)
      : []),
    ...(status === 'PUBLISHED'
      ? ([{ action: 'HIDE', label: '下架', done: '已下架', needsNote: true, variant: 'destructive' }] as const)
      : []),
    ...(status === 'HIDDEN' ? ([{ action: 'RESTORE', label: '恢復公開', done: '已恢復公開' }] as const) : []),
    disputed
      ? { action: 'CLEAR_DISPUTED', label: '取消爭議標註', done: '已取消爭議標註', variant: 'outline' }
      : { action: 'MARK_DISPUTED', label: '標註涉及爭議', done: '已標註涉及爭議', needsNote: true, variant: 'outline' },
    {
      action: 'REQUEST_CONFIRMATION',
      label: '請作者確認',
      done: '已請作者確認內容',
      needsNote: true,
      variant: 'outline',
    },
  ];
}

function ModerationForm({ submission, busy, onDone }: ReviewState & { submission: AdminSubmission }) {
  const id = useId();
  const noteField = useRef<HTMLTextAreaElement>(null);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [missingNote, setMissingNote] = useState(false);
  const [sending, setSending] = useState(false);
  const actions = availableActions(submission);

  if (actions.length === 0) {
    return <p className="border-t p-4 text-sm text-muted-foreground">已退回的投稿不能再變更，作者可以重新投稿。</p>;
  }

  const run = async ({ action, done, needsNote }: ActionConfig) => {
    const trimmed = note.trim();
    if (needsNote && !trimmed) {
      setMissingNote(true);
      setError('這個動作需要填寫說明');
      noteField.current?.focus();
      return;
    }
    setMissingNote(false);
    setError('');
    setSending(true);
    try {
      await api.moderate(submission.id, { action, note: trimmed || undefined });
      setNote('');
      onDone(`${done}：${submission.company.name} ${submission.jobTitle}`);
    } catch (cause) {
      setError(readableError(cause));
    }
    setSending(false);
  };

  return (
    <div className="space-y-3 border-t p-4">
      <div className="space-y-2">
        <Label htmlFor={`${id}-note`}>說明</Label>
        <Textarea
          ref={noteField}
          id={`${id}-note`}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          maxLength={500}
          aria-invalid={missingNote || undefined}
          aria-describedby={`${id}-hint`}
          className="min-h-20"
        />
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          標有 * 的動作必填，最多 500 字。退回與下架的說明會顯示給作者，請作者確認的說明會寄給作者，請不要寫出檢舉人的資料。標註爭議的說明只留在操作紀錄。
        </p>
        {submission.hasInterview && submission.hasSalary && (
          <p className="text-xs text-muted-foreground">
            這篇同時有面試和薪資。「涉及爭議」只會標在面試心得，薪資不會標，避免被看出是同一人；薪資有問題時請用下架，兩邊會一起下架。
          </p>
        )}
      </div>
      <FormError message={error} />
      <div className="flex flex-wrap gap-2">
        {actions.map((config) => (
          <Button
            key={config.action}
            type="button"
            size="sm"
            variant={config.variant}
            disabled={sending || busy}
            onClick={() => run(config)}
          >
            {config.label}
            {config.needsNote && ' *'}
          </Button>
        ))}
      </div>
    </div>
  );
}
