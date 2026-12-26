'use client';

import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Link from 'next/link';
import { FileText, Loader2, PenLine, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import type { MySubmission } from '@careerpilot/shared';
import { EmptyState } from '@/components/blocks/EmptyState';
import { FormError } from '@/components/blocks/FormError';
import { SubmissionContent } from '@/components/submission/SubmissionContent';
import { SubmissionStatusBadge } from '@/components/submission/SubmissionStatusBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { api } from '@/lib/api';
import { readableError } from '@/lib/api-error';
import { formatDate } from '@/lib/format';

export function MySubmissions({ initial }: { initial: MySubmission[] }) {
  const [submissions, setSubmissions] = useState(initial);
  const heading = useRef<HTMLHeadingElement>(null);

  const handleDeleted = (id: number) => {
    // 按下的按鈕會隨之消失，先更新畫面再把焦點移到標題，鍵盤使用者才不會回到頁首
    flushSync(() => setSubmissions((current) => current.filter((item) => item.id !== id)));
    heading.current?.focus();
    toast.success('已刪除投稿');
  };

  return (
    <section>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 ref={heading} tabIndex={-1} className="text-xl font-bold tracking-tight md:text-2xl">
          我的投稿 <span className="tabular-nums">{submissions.length}</span> 篇
        </h2>
        <Button asChild size="sm" variant="outline">
          <Link href="/share">
            <PenLine /> 新增投稿
          </Link>
        </Button>
      </div>
      {submissions.length === 0 ? (
        <EmptyState
          icon={<FileText />}
          title="還沒有投稿"
          description="分享一次面試或一份薪資，人工審核後公開。"
        />
      ) : (
        <ul className="space-y-4">
          {submissions.map((submission) => (
            <SubmissionCard
              key={submission.id}
              submission={submission}
              onConfirmed={(updated) =>
                setSubmissions((current) => current.map((item) => (item.id === updated.id ? updated : item)))
              }
              onDeleted={() => handleDeleted(submission.id)}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

interface SubmissionCardProps {
  submission: MySubmission;
  onConfirmed: (submission: MySubmission) => void;
  onDeleted: () => void;
}

function SubmissionCard({ submission, onConfirmed, onDeleted }: SubmissionCardProps) {
  const { company, role, jobTitle, status, disputed, moderationNote, needsConfirmation } = submission;
  // 已退回的投稿不會再公開，不需要作者確認
  const askToConfirm = needsConfirmation && status !== 'REJECTED';
  const title = useRef<HTMLHeadingElement>(null);

  const handleConfirmed = (updated: MySubmission) => {
    flushSync(() => onConfirmed(updated));
    title.current?.focus();
    toast.success('已確認內容');
  };

  return (
    <li className="rounded-[var(--radius-lg)] border bg-card p-5">
      <div className="flex flex-wrap items-center gap-1.5">
        <SubmissionStatusBadge status={status} />
        {disputed && <Badge variant="warning">涉及爭議</Badge>}
        {submission.hasInterview && <Badge variant="outline">面試</Badge>}
        {submission.hasSalary && <Badge variant="outline">薪資</Badge>}
      </div>
      <h3 ref={title} tabIndex={-1} className="mt-3 break-words font-bold">
        {company.name}　{jobTitle}
      </h3>
      <p className="mt-1 text-sm text-muted-foreground">
        {role.name}，{formatDate(submission.createdAt)} 送出
      </p>

      {moderationNote && (
        <div className="mt-4 rounded-[var(--radius)] bg-muted p-4 text-sm leading-relaxed">
          <p className="font-semibold">審核員說明</p>
          <p className="mt-1 whitespace-pre-wrap break-words">{moderationNote}</p>
        </div>
      )}
      {status === 'PUBLISHED' && submission.hasInterview && submission.hasSalary && (
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          薪資會比面試晚 1 到 7 天公開，避免被看出是同一人。
        </p>
      )}
      {askToConfirm && <ConfirmRequest id={submission.id} onConfirmed={handleConfirmed} />}

      <details className="mt-4" open={askToConfirm}>
        <summary className="w-fit cursor-pointer text-sm font-semibold text-primary">我填的內容</summary>
        <div className="mt-4 border-t pt-4">
          <SubmissionContent interview={submission.interview} salary={submission.salary} />
        </div>
      </details>

      <div className="mt-4 flex justify-end">
        <DeleteSubmission submission={submission} onDeleted={onDeleted} />
      </div>
    </li>
  );
}

function ConfirmRequest({ id, onConfirmed }: { id: number; onConfirmed: (submission: MySubmission) => void }) {
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  const handleConfirm = async () => {
    setError('');
    setSending(true);
    try {
      onConfirmed(await api.confirmSubmission(id));
    } catch (cause) {
      setError(readableError(cause));
      setSending(false);
    }
  };

  return (
    <div className="mt-4 space-y-3 rounded-[var(--radius)] bg-warning-soft p-4 text-sm leading-relaxed">
      <p>
        <strong className="text-warning">審核員請你確認內容。</strong>
        請再看一次下面你填的內容。如果都是你親身經歷且屬實，請按確認；如果有誤，請刪除這篇後重新投稿。
      </p>
      <FormError message={error} />
      <Button size="sm" onClick={handleConfirm} disabled={sending}>
        {sending && <Loader2 className="animate-spin" />} 確認內容屬實
      </Button>
    </div>
  );
}

function DeleteSubmission({ submission, onDeleted }: { submission: MySubmission; onDeleted: () => void }) {
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setError('');
    setDeleting(true);
    try {
      await api.deleteSubmission(submission.id);
      onDeleted();
    } catch (cause) {
      setError(readableError(cause));
      setDeleting(false);
    }
  };

  return (
    <Dialog onOpenChange={() => setError('')}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="text-destructive"
          aria-label={`刪除投稿：${submission.company.name} ${submission.jobTitle}`}
        >
          <Trash2 /> 刪除
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>刪除這篇投稿？</DialogTitle>
          <DialogDescription>
            {submission.company.name}　{submission.jobTitle}。
            {submission.hasInterview && submission.hasSalary && '面試和薪資會一起刪除。'}
            刪除後無法復原。內容會立即從公開頁面消失，統計數字會稍晚更新。
          </DialogDescription>
        </DialogHeader>
        <FormError message={error} />
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">取消</Button>
          </DialogClose>
          <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
            {deleting && <Loader2 className="animate-spin" />} 刪除投稿
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
