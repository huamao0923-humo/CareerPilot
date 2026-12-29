'use client';

import { useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Loader2, PenLine } from 'lucide-react';
import type { YearsBand } from '@careerpilot/shared';
import { Field } from '@/app/share/Field';
import { FormError } from '@/components/blocks/FormError';
import { useAuth } from '@/components/providers/AuthProvider';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { api } from '@/lib/api';
import { ApiRequestError, readableError } from '@/lib/api-error';
import { formatYearsBand } from '@/lib/format';
import { RECORDS_HREF } from '@/lib/profile';
import { QA_KIND_LABEL, QA_LENGTH, qaBodyError, qaLength, YEARS_BANDS } from '@/lib/qa';
import { buildHref } from '@/lib/search-params';

interface QaFormProps {
  slug: string;
  /** 要回答的題目；沒有就是提問。questionId 只有網友提問才有，沒有代表編輯練習題 */
  answerTo?: { question: string; questionId?: string };
  /** 這一題在頁面上的 id，登入後回到這裡 */
  anchor: string;
}

/** 平常只是一個按鈕，按下才展開表單；沒登入時改成登入連結，登入後回到這一題。 */
export function QaForm({ slug, answerTo, anchor }: QaFormProps) {
  const { user } = useAuth();
  const returnTo = `${buildHref(usePathname(), Object.fromEntries(useSearchParams()))}#${anchor}`;
  const loginHref = `/login?from=${encodeURIComponent(returnTo)}`;
  const trigger = useRef<HTMLButtonElement>(null);
  const notice = useRef<HTMLParagraphElement>(null);
  const [view, setView] = useState<'closed' | 'open' | 'sent'>('closed');
  const kind = answerTo ? 'ANSWER' : 'QUESTION';

  if (user === null) {
    const label = `登入後${QA_KIND_LABEL[kind]}`;
    return (
      <Button asChild size="sm" variant="outline">
        <Link href={loginHref} aria-label={answerTo && `${label}：${answerTo.question}`}>
          {label}
        </Link>
      </Button>
    );
  }

  // 按下的按鈕會隨之消失，先更新畫面再移動焦點
  const close = () => {
    flushSync(() => setView('closed'));
    trigger.current?.focus();
  };
  const showSent = () => {
    flushSync(() => setView('sent'));
    notice.current?.focus();
  };

  if (view === 'sent') {
    return (
      <p
        ref={notice}
        tabIndex={-1}
        className="rounded-[var(--radius)] bg-success-soft p-3 text-sm leading-relaxed text-success"
      >
        已送出{QA_KIND_LABEL[kind]}，審核通過後才會公開。可以到
        <Link href={`${RECORDS_HREF}#qa`} className="font-semibold underline underline-offset-2">
          我的問答
        </Link>
        看狀態。
      </p>
    );
  }
  if (view === 'open') {
    return (
      <PostForm slug={slug} answerTo={answerTo} loginHref={loginHref} onSent={showSent} onCancel={close} />
    );
  }

  const label = !answerTo ? '我要提問' : answerTo.questionId ? '我來回答' : '我會怎麼答';
  return (
    <Button
      ref={trigger}
      type="button"
      size="sm"
      variant="outline"
      disabled={!user}
      aria-label={answerTo && `${label}：${answerTo.question}`}
      onClick={() => setView('open')}
    >
      <PenLine /> {label}
    </Button>
  );
}

function PostForm({
  slug,
  answerTo,
  loginHref,
  onSent,
  onCancel,
}: Omit<QaFormProps, 'anchor'> & { loginHref: string; onSent: () => void; onCancel: () => void }) {
  const id = useId();
  const field = useRef<HTMLTextAreaElement>(null);
  const [body, setBody] = useState('');
  const [workedInRole, setWorkedInRole] = useState(false);
  const [bodyError, setBodyError] = useState('');
  const [failure, setFailure] = useState<unknown>();
  const [sending, setSending] = useState(false);
  const kind = answerTo ? 'ANSWER' : 'QUESTION';
  const { min, max } = QA_LENGTH[kind];

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const invalid = qaBodyError(kind, body);
    setBodyError(invalid ?? '');
    setFailure(undefined);
    if (invalid) {
      field.current?.focus();
      return;
    }
    const yearsBand = new FormData(event.currentTarget).get('yearsBand');
    setSending(true);
    try {
      if (answerTo) {
        const { question, questionId } = answerTo;
        await api.createAnswer(slug, {
          ...(questionId ? { questionId } : { practiceQuestion: question }),
          body: body.trim(),
          workedInRole,
          yearsBand: (yearsBand as YearsBand | null) || undefined,
        });
      } else {
        await api.createQuestion(slug, { body: body.trim() });
      }
      onSent();
    } catch (cause) {
      setFailure(cause);
      setSending(false);
    }
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="space-y-4 rounded-[var(--radius)] border bg-background p-4 text-left"
    >
      <Field
        id={`${id}-body`}
        label={answerTo ? '你的回答' : '你的問題'}
        hint={`${min} 到 ${max} 字，目前 ${qaLength(body)} 字。不要寫公司名稱、人名或考題原文，也不能放網址。`}
        error={bodyError}
      >
        {(props) => (
          <Textarea
            {...props}
            ref={field}
            autoFocus
            value={body}
            // 提問只有一行，貼上的換行改成空白
            onChange={({ target }) => setBody(answerTo ? target.value : target.value.replace(/\n/g, ' '))}
            className={answerTo ? undefined : 'min-h-20'}
          />
        )}
      </Field>
      {answerTo && (
        <div className="space-y-3">
          <label className="flex min-h-6 w-fit cursor-pointer items-center gap-2.5 text-sm font-medium">
            <input
              type="checkbox"
              checked={workedInRole}
              onChange={(event) => setWorkedInRole(event.target.checked)}
              aria-describedby={`${id}-worked-hint`}
              className="size-5 shrink-0 accent-primary"
            />
            我擔任過這個職稱
          </label>
          {workedInRole && (
            <Field id={`${id}-years`} label="做了多久" optional>
              {(props) => (
                <Select {...props} name="yearsBand" defaultValue="" className="max-w-52">
                  <option value="">不顯示</option>
                  {YEARS_BANDS.map((band) => (
                    <option key={band} value={band}>
                      {formatYearsBand(band)}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
          )}
          <p id={`${id}-worked-hint`} className="text-xs leading-relaxed text-muted-foreground">
            勾選後會和回答一起公開，並標明「自己填的，未查證」。
          </p>
        </div>
      )}
      <p className="text-xs leading-relaxed text-muted-foreground">
        送出後由審核員看過才公開。公開時不顯示你的暱稱或帳號。
      </p>
      <FormError message={failure ? readableError(failure) : ''} />
      {failure instanceof ApiRequestError && failure.status === 401 && (
        <p className="text-sm">
          <Link
            href={loginHref}
            target="_blank"
            className="font-semibold text-primary underline underline-offset-4"
          >
            重新登入（開新分頁）
          </Link>
          ，登入後回到這一頁再送出，內容還在。
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" size="sm" disabled={sending}>
          {sending && <Loader2 className="animate-spin" />} 送出{QA_KIND_LABEL[kind]}
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={onCancel}>
          取消
        </Button>
      </div>
    </form>
  );
}
