'use client';

import { useId, useState } from 'react';
import type { AdminReport } from '@careerpilot/shared';
import { FormError } from '@/components/blocks/FormError';
import { Facts } from '@/components/submission/SubmissionContent';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { api } from '@/lib/api';
import { readableError } from '@/lib/api-error';
import { formatDate } from '@/lib/format';
import { REPORT_REASON_LABEL } from '@/lib/labels';
import { REPORT_TARGET_LABEL } from '@/lib/qa';
import { QaReview } from './QaReview';
import { SubmissionReview, type ReviewState } from './SubmissionReview';

export function ReportDetail({ report, busy, onDone }: ReviewState & { report: AdminReport }) {
  return (
    <div className="space-y-4">
      <section className="rounded-[var(--radius)] border bg-card">
        <div className="p-4">
          <h2 className="text-lg font-bold">檢舉：{REPORT_REASON_LABEL[report.reason]}</h2>
          <Facts
            items={[
              ['檢舉編號', report.id],
              ['對象', REPORT_TARGET_LABEL[report.targetType]],
              ['檢舉日期', formatDate(report.createdAt)],
              ['聯絡 Email', report.contactEmail ?? '未留'],
            ]}
          />
          <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed">{report.detail}</p>
        </div>
        {report.status === 'OPEN' ? (
          <ResolveForm reportId={report.id} busy={busy} onDone={onDone} />
        ) : (
          <p className="whitespace-pre-wrap break-words border-t p-4 text-sm">
            <span className="font-semibold">已結案：</span>
            {report.resolution}
          </p>
        )}
      </section>
      {report.submission && <SubmissionReview submission={report.submission} busy={busy} onDone={onDone} />}
      {report.qaPost && <QaReview post={report.qaPost} busy={busy} onDone={onDone} />}
    </div>
  );
}

function ResolveForm({ reportId, busy, onDone }: ReviewState & { reportId: number }) {
  const id = useId();
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const resolution = String(new FormData(event.currentTarget).get('resolution')).trim();
    if (!resolution) {
      setError('請填寫處理結果');
      return;
    }
    setError('');
    setSending(true);
    try {
      await api.resolveReport(reportId, resolution);
      onDone('檢舉已結案');
    } catch (cause) {
      setError(readableError(cause));
    }
    setSending(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 border-t p-4">
      <div className="space-y-2">
        <Label htmlFor={`${id}-resolution`}>處理結果</Label>
        <Textarea
          id={`${id}-resolution`}
          name="resolution"
          required
          maxLength={500}
          aria-describedby={`${id}-hint`}
          className="min-h-20"
        />
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          結案不會改變內容的狀態。需要下架或其他處理時，請先在下方進行。
        </p>
      </div>
      <FormError message={error} />
      <Button type="submit" size="sm" disabled={sending || busy}>
        結案
      </Button>
    </form>
  );
}
