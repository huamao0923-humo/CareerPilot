'use client';

import { useEffect, useId, useRef, useState } from 'react';
import type { AdminEditorialItem, EditorialAction } from '@careerpilot/shared';
import { FormError } from '@/components/blocks/FormError';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ApiRequestError, readableError, toApiRequestError } from '@/lib/api-error';
import { formatDate } from '@/lib/format';
import { EditorialContentView } from './EditorialContentView';
import {
  EDITORIAL_KIND_LABEL,
  EDITORIAL_STATUS_LABEL,
  editorialTitle,
  type EditorialKind,
} from './editorial-labels';
import type { ReviewState } from './SubmissionReview';

interface EditorialReviewProps extends ReviewState {
  item: AdminEditorialItem;
  /** 內容已不是畫面上的版本：顯示訊息並重新讀取清單 */
  onStale: (message: string) => void;
}

const STATUS_VARIANT = { PENDING: 'secondary', PUBLISHED: 'success', WITHDRAWN: 'warning' } as const;

/** 依 docs/SPEC.md「編輯內容」的「出現在」 */
const PLACE: Record<EditorialKind, string> = {
  DEPARTMENTS: '公司頁總覽、公司搜尋與篩選',
  HIRING_GUIDE: '公司頁面試分頁',
  COMPANY_GUIDE: '公司頁總覽',
  COMPANY_NOTES: '公司頁面試與薪資分頁',
  ROLE_PREP: '職稱準備頁',
};

export function EditorialReview({ item, ...state }: EditorialReviewProps) {
  const article = useRef<HTMLElement>(null);
  const [title, detail] = editorialTitle(item);

  // 換到下一筆或新版本時回到開頭；停在原位的話，同一位置就是下一筆的核可按鈕
  useEffect(() => {
    const element = article.current!;
    if (element.getBoundingClientRect().top < parseFloat(getComputedStyle(element).scrollMarginTop)) {
      element.scrollIntoView();
    }
  }, [item.contentHash]);

  return (
    <article ref={article} className="scroll-mt-20 rounded-[var(--radius)] border bg-card text-sm leading-relaxed">
      <header className="space-y-3 border-b p-4">
        <div>
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant={STATUS_VARIANT[item.status]}>{EDITORIAL_STATUS_LABEL[item.status]}</Badge>
            <Badge variant="outline">{EDITORIAL_KIND_LABEL[item.kind]}</Badge>
          </div>
          <h2 className="mt-2 break-words text-lg font-bold">{title}</h2>
          <p className="break-words">{detail}</p>
        </div>
        <p>
          <span className="font-semibold">公開後出現在：</span>
          {PLACE[item.kind]}
        </p>
        <p className="text-muted-foreground">
          {item.reviewedAt
            ? `上次審核：${formatDate(item.reviewedAt)}，${item.reviewedBy ?? '帳號已刪除'}`
            : '還沒有審核過'}
        </p>
        {item.note && (
          <p className="whitespace-pre-wrap break-words rounded-[var(--radius-sm)] bg-muted p-3">
            <span className="font-semibold">上次的說明：</span>
            {item.note}
          </p>
        )}
      </header>
      <div className="space-y-5 p-4">
        <EditorialContentView item={item} />
      </div>
      <ActionForm item={item} {...state} />
    </article>
  );
}

function ActionForm({ item, busy, onDone, onStale }: EditorialReviewProps) {
  const id = useId();
  const noteField = useRef<HTMLTextAreaElement>(null);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [missingNote, setMissingNote] = useState(false);
  const [sending, setSending] = useState(false);

  const run = async (action: EditorialAction['action']) => {
    const withdraw = action === 'WITHDRAW';
    const trimmed = note.trim();
    if (withdraw && !trimmed) {
      setMissingNote(true);
      setError('下架需要填寫原因');
      noteField.current?.focus();
      return;
    }
    setMissingNote(false);
    setError('');
    setSending(true);
    try {
      await sendAction(item.id, {
        action,
        contentHash: item.contentHash,
        status: item.status,
        note: withdraw ? trimmed : undefined,
      });
      onDone(`${withdraw ? '已下架' : '已核可公開'}：${editorialTitle(item).join(' ')}`);
    } catch (cause) {
      if (cause instanceof ApiRequestError && cause.status === 409) {
        onStale('這筆的內容或狀態剛才已變更，這次沒有生效。清單已重新讀取，請看過最新內容再決定。');
      } else {
        setError(readableError(cause));
      }
    }
    setSending(false);
  };

  return (
    <div className="space-y-3 border-t p-4">
      {item.status !== 'WITHDRAWN' && (
        <div className="space-y-2">
          <Label htmlFor={`${id}-note`}>下架原因</Label>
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
            只有下架需要填，最多 500 字，不會公開。下架後重新匯入也不會恢復，只能由審核員再次核可。
          </p>
        </div>
      )}
      <FormError message={error} />
      <div className="flex flex-wrap gap-2">
        {item.status !== 'PUBLISHED' && (
          <Button type="button" size="sm" disabled={sending || busy} onClick={() => run('APPROVE')}>
            核可公開
          </Button>
        )}
        {item.status !== 'WITHDRAWN' && (
          <Button
            type="button"
            size="sm"
            variant="destructive"
            disabled={sending || busy}
            onClick={() => run('WITHDRAW')}
          >
            下架 *
          </Button>
        )}
      </div>
    </div>
  );
}

async function sendAction(id: number, input: EditorialAction): Promise<void> {
  const res = await fetch(`/api/admin/editorial/${id}/actions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw await toApiRequestError(res);
}
