'use client';

import { useRef, useState, useTransition } from 'react';
import { flushSync } from 'react-dom';
import { useRouter } from 'next/navigation';
import type { AdminProgress, ProgressReview } from '@careerpilot/shared';
import { FormError } from '@/components/blocks/FormError';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { readableError } from '@/lib/api-error';
import { formatMonth } from '@/lib/format';
import {
  PROGRESS_OUTCOME_LABEL,
  PROGRESS_STAGE_LABEL,
  SALARY_TIMING_LABEL,
  WAIT_BAND_LABEL,
} from '@/lib/progress';

/** INCLUDED、EXCLUDED 的清單只能改成另一種 */
const ACTIONS: Array<{ action: ProgressReview['action']; label: string; done: string; hiddenIn: ProgressView }> = [
  { action: 'INCLUDE', label: '計入統計', done: '已計入', hiddenIn: 'INCLUDED' },
  { action: 'EXCLUDE', label: '不計入', done: '已排除', hiddenIn: 'EXCLUDED' },
];

const COLUMNS = ['公司', '職務', '關卡', '結果', '月份', '等多久', '何時說薪資', '帳號建立', '回報數', '同公司'];

export type ProgressView = 'PENDING' | 'INCLUDED' | 'EXCLUDED';

interface ProgressTableProps {
  reports: AdminProgress[];
  view: ProgressView;
  empty: React.ReactNode;
}

export function ProgressTable({ reports, view, empty }: ProgressTableProps) {
  const router = useRouter();
  const notice = useRef<HTMLParagraphElement>(null);
  const [selected, setSelected] = useState<ReadonlySet<number>>(new Set());
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [refreshing, startRefresh] = useTransition();
  const busy = sending || refreshing;
  const allSelected = selected.size === reports.length;

  const toggle = (id: number) => {
    const next = new Set(selected);
    if (!next.delete(id)) next.add(id);
    setSelected(next);
  };

  const run = async (action: ProgressReview['action'], done: string) => {
    setMessage('');
    setError('');
    if (selected.size === 0) {
      setError('請先勾選要處理的回報');
      return;
    }
    setSending(true);
    try {
      // 帶回畫面上看到的版本，之後改過的內容不會被誤計入
      const items = reports.filter(({ id }) => selected.has(id)).map(({ id, version }) => ({ id, version }));
      const { updated, skipped } = await api.reviewProgress({ action, items });
      flushSync(() => {
        setSelected(new Set());
        setMessage(
          `${done} ${updated} 筆。` +
            (skipped > 0
              ? `另有 ${skipped} 筆沒有處理，因為內容或狀態剛才有變更、已被刪除，或作者取消了同意。清單已重新讀取，請看過再決定。`
              : ''),
        );
      });
      notice.current?.focus();
      startRefresh(() => router.refresh());
    } catch (cause) {
      setError(readableError(cause));
    }
    setSending(false);
  };

  return (
    <div className="space-y-4" aria-busy={refreshing}>
      <p
        ref={notice}
        tabIndex={-1}
        role="status"
        className={message && 'rounded-[var(--radius)] bg-accent p-3 text-sm leading-relaxed font-medium'}
      >
        {message}
      </p>
      {reports.length === 0 ? (
        empty
      ) : (
        <>
          <div className="space-y-1 text-sm leading-relaxed text-muted-foreground">
            <p>只列出本人同意計入、且 Email 已驗證的回報。單筆不會公開，計入後只出現在達到人數門檻的統計裡。</p>
            <p>
              可疑的情況：新帳號集中回報同一家公司，或同一個帳號對同一家公司回報很多筆。「回報數」與「同公司」是這位作者同意計入的筆數。
            </p>
          </div>
          <div
            role="region"
            aria-label="進度回報清單，可左右捲動"
            tabIndex={0}
            className="overflow-x-auto rounded-[var(--radius)] border bg-card"
          >
            <table className="w-full min-w-[64rem] text-left text-sm">
              <thead className="border-b bg-muted">
                <tr>
                  <th scope="col" className="px-3 py-2">
                    <input
                      type="checkbox"
                      aria-label="全選這一頁"
                      checked={allSelected}
                      disabled={busy}
                      onChange={() => setSelected(new Set(allSelected ? [] : reports.map(({ id }) => id)))}
                      className="block size-5 accent-primary"
                    />
                  </th>
                  {COLUMNS.map((column) => (
                    <th key={column} scope="col" className="px-3 py-2 font-semibold whitespace-nowrap">
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y tabular-nums">
                {reports.map(({ id, company, role, author, ...report }) => (
                  <tr key={id} className={selected.has(id) ? 'bg-accent' : undefined}>
                    <td className="px-3 py-2.5">
                      <input
                        type="checkbox"
                        aria-label={`選取第 ${id} 筆：${company.name} ${role.name}`}
                        checked={selected.has(id)}
                        disabled={busy}
                        onChange={() => toggle(id)}
                        className="block size-5 accent-primary"
                      />
                    </td>
                    <td className="px-3 py-2.5 font-semibold">{company.name}</td>
                    <td className="px-3 py-2.5">{role.name}</td>
                    <td className="px-3 py-2.5">{PROGRESS_STAGE_LABEL[report.stage]}</td>
                    <td className="px-3 py-2.5">{PROGRESS_OUTCOME_LABEL[report.outcome]}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap">{formatMonth(report.month)}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      {report.waitBand ? WAIT_BAND_LABEL[report.waitBand] : '－'}
                    </td>
                    <td className="px-3 py-2.5">
                      {report.salaryTiming ? SALARY_TIMING_LABEL[report.salaryTiming] : '未填'}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">{formatMonth(author.joinedMonth)}</td>
                    <td className="px-3 py-2.5">{author.reports}</td>
                    <td className="px-3 py-2.5">{author.reportsForCompany}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <FormError message={error} />
          <div className="flex flex-wrap items-center gap-2">
            {ACTIONS.filter(({ hiddenIn }) => hiddenIn !== view).map(({ action, label, done }) => (
              <Button
                key={action}
                type="button"
                size="sm"
                variant={action === 'INCLUDE' ? 'default' : 'outline'}
                disabled={busy}
                onClick={() => run(action, done)}
              >
                勾選的{label}
              </Button>
            ))}
            <span className="text-sm tabular-nums text-muted-foreground">
              已勾選 {selected.size} / {reports.length} 筆
            </span>
          </div>
        </>
      )}
    </div>
  );
}
