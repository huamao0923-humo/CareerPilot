'use client';

import { useRef, useState, useTransition } from 'react';
import { flushSync } from 'react-dom';
import { useRouter } from 'next/navigation';
import type { CompanyRef, ProgressReview, ProgressReviewResult } from '@careerpilot/shared';
import { FormError } from '@/components/blocks/FormError';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { readableError } from '@/lib/api-error';

/** INCLUDED、EXCLUDED 的清單只能改成另一種 */
const ACTIONS: Array<{ action: ProgressReview['action']; label: string; done: string; hiddenIn: ReviewView }> = [
  { action: 'INCLUDE', label: '計入統計', done: '已計入', hiddenIn: 'INCLUDED' },
  { action: 'EXCLUDE', label: '不計入', done: '已排除', hiddenIn: 'EXCLUDED' },
];

export type ReviewView = 'PENDING' | 'INCLUDED' | 'EXCLUDED';

interface StatsReviewTableProps<T> {
  /** 清單的名稱，給螢幕閱讀器用 */
  label: string;
  hint: React.ReactNode;
  reports: T[];
  view: ReviewView;
  empty: React.ReactNode;
  /** 第一欄固定是公司 */
  columns: Array<[title: string, cell: (report: T) => React.ReactNode]>;
  review: (input: ProgressReview) => Promise<ProgressReviewResult>;
}

/** 只併入統計的回報共用：勾選後整批計入或排除 */
export function StatsReviewTable<T extends { id: number; version: number; company: CompanyRef; isNewCompany: boolean }>({
  label,
  hint,
  reports,
  view,
  empty,
  columns,
  review,
}: StatsReviewTableProps<T>) {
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
      const { updated, skipped } = await review({ action, items });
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
            {hint}
            {reports.some(({ isNewCompany }) => isNewCompany) && (
              <p>標「新公司」的由使用者新增，計入後名稱會出現在搜尋與列表，請先確認名稱正確。</p>
            )}
          </div>
          <div
            role="region"
            aria-label={`${label}，可左右捲動`}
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
                  {['公司', ...columns.map(([title]) => title)].map((column) => (
                    <th key={column} scope="col" className="px-3 py-2 font-semibold whitespace-nowrap">
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y tabular-nums">
                {reports.map((report) => (
                  <tr key={report.id} className={selected.has(report.id) ? 'bg-accent' : undefined}>
                    <td className="px-3 py-2.5">
                      <input
                        type="checkbox"
                        aria-label={`選取第 ${report.id} 筆：${report.company.name}`}
                        checked={selected.has(report.id)}
                        disabled={busy}
                        onChange={() => toggle(report.id)}
                        className="block size-5 accent-primary"
                      />
                    </td>
                    <td className="px-3 py-2.5 font-semibold">
                      {report.company.name}
                      {report.isNewCompany && (
                        <Badge variant="accent" className="ml-2">
                          新公司
                        </Badge>
                      )}
                    </td>
                    {columns.map(([title, cell]) => (
                      <td key={title} className="px-3 py-2.5">
                        {cell(report)}
                      </td>
                    ))}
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
