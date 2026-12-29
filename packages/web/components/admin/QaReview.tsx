'use client';

import { useId, useRef, useState } from 'react';
import type { AdminQaPost, QaAction } from '@careerpilot/shared';
import { FormError } from '@/components/blocks/FormError';
import { Facts } from '@/components/submission/SubmissionContent';
import { SubmissionStatusBadge } from '@/components/submission/SubmissionStatusBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { api } from '@/lib/api';
import { readableError } from '@/lib/api-error';
import { formatDate, formatYearsBand } from '@/lib/format';
import { QA_KIND_LABEL } from '@/lib/qa';
import { AuthorSuspension } from './AuthorSuspension';
import type { ReviewState } from './SubmissionReview';

const CHECKLIST = [
  '沒有公司名稱，包括簡稱、代號或一看就知道是哪家的描述。',
  '沒有人名、電話、社群帳號等能認出個人的資訊。',
  '不是真實考題的原文。',
  '沒有網址、廣告、辱罵或歧視。',
];

export function QaReview({ post, ...state }: ReviewState & { post: AdminQaPost }) {
  return (
    <article className="rounded-[var(--radius)] border bg-card">
      <header className="border-b p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <SubmissionStatusBadge status={post.status} />
          <Badge variant="outline">{QA_KIND_LABEL[post.kind]}</Badge>
          {post.openReports > 0 && <Badge variant="destructive">{post.openReports} 件待處理檢舉</Badge>}
        </div>
        <h2 className="mt-2 text-lg font-bold break-words">
          {post.role.name}：{QA_KIND_LABEL[post.kind]}
        </h2>
        <Facts
          items={[
            ['問答編號', post.id],
            ['送出日期', formatDate(post.createdAt)],
            ['同一作者的問答', `${post.authorPostCount} 則`],
            ...(post.kind === 'ANSWER' ? [['自填經驗', experience(post)] as [string, string]] : []),
          ]}
        />
        {post.moderationNote && (
          <p className="mt-3 rounded-[var(--radius-sm)] bg-muted p-3 text-sm break-words whitespace-pre-wrap">
            <span className="font-semibold">目前的說明：</span>
            {post.moderationNote}
          </p>
        )}
      </header>
      <div className="space-y-4 p-4 text-sm leading-relaxed">
        {post.question && (
          <div>
            <h3 className="font-semibold">回答的題目</h3>
            <p className="mt-1 break-words">{post.question}</p>
          </div>
        )}
        <div>
          <h3 className="font-semibold">{QA_KIND_LABEL[post.kind]}內容</h3>
          <p className="mt-1 text-base break-words whitespace-pre-wrap">{post.body}</p>
        </div>
        <div className="rounded-[var(--radius-sm)] bg-muted p-3">
          <h3 className="font-semibold">公開前請確認</h3>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            {CHECKLIST.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
      <ActionForm post={post} {...state} />
      <AuthorSuspension target={{ targetType: 'QA', id: post.id }} suspended={post.authorSuspended} {...state} />
    </article>
  );
}

function experience({ workedInRole, yearsBand }: AdminQaPost): string {
  if (!workedInRole) return '沒有勾選';
  return yearsBand ? `做過，${formatYearsBand(yearsBand)}` : '做過，沒填年資';
}

interface ActionConfig {
  action: QaAction['action'];
  label: string;
  /** 完成後的提示 */
  done: string;
  needsNote?: boolean;
}

const ACTIONS: Record<AdminQaPost['status'], ActionConfig[]> = {
  PENDING: [
    { action: 'APPROVE', label: '通過', done: '已通過' },
    { action: 'REJECT', label: '退回', done: '已退回', needsNote: true },
  ],
  PUBLISHED: [{ action: 'HIDE', label: '下架', done: '已下架', needsNote: true }],
  HIDDEN: [{ action: 'RESTORE', label: '恢復公開', done: '已恢復公開' }],
  REJECTED: [],
};

function ActionForm({ post, busy, onDone }: ReviewState & { post: AdminQaPost }) {
  const id = useId();
  const noteField = useRef<HTMLTextAreaElement>(null);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [missingNote, setMissingNote] = useState(false);
  const [sending, setSending] = useState(false);
  const actions = ACTIONS[post.status];

  if (actions.length === 0) {
    return <p className="border-t p-4 text-sm text-muted-foreground">已退回的問答不能再變更，作者可以重新送出。</p>;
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
      await api.moderateQa(post.id, { action, note: needsNote ? trimmed : undefined });
      setNote('');
      onDone(`${done}：${post.role.name}的${QA_KIND_LABEL[post.kind]}`);
    } catch (cause) {
      setError(readableError(cause));
    }
    setSending(false);
  };

  return (
    <div className="space-y-3 border-t p-4">
      {actions.some(({ needsNote }) => needsNote) && (
        <div className="space-y-2">
          <Label htmlFor={`${id}-note`}>退回或下架的說明</Label>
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
            標有 * 的動作必填，最多 500 字，會顯示給作者。請不要寫出檢舉人的資料。
            {post.kind === 'QUESTION' && post.status === 'PUBLISHED' && '下架提問後，底下的回答也不會公開。'}
          </p>
        </div>
      )}
      <FormError message={error} />
      <div className="flex flex-wrap gap-2">
        {actions.map((config) => (
          <Button
            key={config.action}
            type="button"
            size="sm"
            variant={config.needsNote ? 'destructive' : 'default'}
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
