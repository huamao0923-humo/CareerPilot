'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2, Plus, X } from 'lucide-react';
import type { RoleItem } from '@careerpilot/shared';
import { FormError } from '@/components/blocks/FormError';
import { CompanyPicker } from '@/components/company/CompanyPicker';
import { RolePicker } from '@/components/role/RolePicker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/Skeleton';
import { api } from '@/lib/api';
import { ApiRequestError, readableError } from '@/lib/api-error';
import type { Hall } from '@/lib/halls';
import { applyLink, checkDraft, emptyDraft, type Draft, type Replaced } from './draft';
import { Field } from './Field';
import { InterviewFields } from './InterviewFields';
import { SalaryFields } from './SalaryFields';

interface ShareFormProps {
  roles: RoleItem[];
  /** 從哪個館進來；該段先展開，並排在前面 */
  from?: Hall;
  /** 網址帶來的公司與職務；草稿填的不同時以網址為準，並告訴使用者 */
  companyId?: number;
  companyName?: string;
  roleSlug?: string;
  userId: number;
}

/** 草稿只存在這個分頁，關閉分頁就消失；鍵含使用者 id，換帳號不會看到前一個人的內容。 */
export function ShareForm({ roles, from, companyId, companyName, roleSlug, userId }: ShareFormProps) {
  const storageKey = `share-draft-v1:${userId}`;
  const [start, setStart] = useState<{ draft: Draft; replaced: Replaced; restored: boolean }>();

  const prefill = useCallback(
    (draft: Draft) => {
      if (from) draft.open[from] = true;
      const company = companyId && companyName ? { id: companyId, name: companyName } : undefined;
      return { draft, replaced: applyLink(draft, company, roleSlug) };
    },
    [from, companyId, companyName, roleSlug],
  );

  // 伺服器讀不到 sessionStorage，所以掛載後才決定初始內容
  useEffect(() => {
    const saved = sessionStorage.getItem(storageKey);
    setStart({ ...prefill(saved ? (JSON.parse(saved) as Draft) : emptyDraft()), restored: saved !== null });
  }, [storageKey, prefill]);

  if (!start) {
    return (
      <div role="status" className="space-y-4">
        <span className="sr-only">載入中</span>
        <Skeleton className="h-72 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  const clear = () => {
    sessionStorage.removeItem(storageKey);
    flushSync(() => setStart({ ...prefill(emptyDraft()), restored: false }));
    document.getElementById('company')?.focus();
  };

  const roleName = (wanted?: string | null) => roles.find(({ slug }) => slug === wanted)?.name;
  const { replaced } = start;
  const changes = [
    replaced.company && `公司已從「${replaced.company.name}」改成「${companyName}」`,
    replaced.roleSlug && `職稱已從「${roleName(replaced.roleSlug)}」改成「${roleName(roleSlug)}」`,
  ].filter(Boolean);

  return (
    <>
      {start.restored && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius)] bg-accent px-4 py-3 text-sm">
          <div className="space-y-1">
            <p>已還原你上次還沒送出的內容。</p>
            {changes.length > 0 && (
              <p className="font-semibold">
                依你剛才開啟的連結，{changes.join('，')}。其他內容沒有變，請確認寫的是同一段經歷。
              </p>
            )}
          </div>
          <Button variant="outline" size="sm" onClick={clear}>
            清空重填
          </Button>
        </div>
      )}
      <Form
        key={String(start.restored)}
        initial={start.draft}
        storageKey={storageKey}
        roles={roles}
        from={from}
      />
    </>
  );
}

const PARTS: Record<Hall, { title: string; description: string }> = {
  interview: { title: '面試經驗', description: '時間、結果、流程與考題' },
  salary: { title: '薪資', description: '底薪、獎金與年資；公開時只顯示統計和區間' },
};

interface FormProps extends Pick<ShareFormProps, 'roles' | 'from'> {
  initial: Draft;
  storageKey: string;
}

function Form({ initial, storageKey, roles, from }: FormProps) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [draft, setDraft] = useState(initial);
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState<unknown>();

  // 第一次送出前不顯示錯誤，之後隨輸入即時更新
  const errors = submitted ? checkDraft(draft, new Date()).errors : {};
  const thisYear = new Date().getFullYear();
  const years = Array.from({ length: 10 }, (_, index) => thisYear - index);

  const update = (patch: Partial<Draft>) => {
    const next = { ...draft, ...patch };
    setDraft(next);
    sessionStorage.setItem(storageKey, JSON.stringify(next));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const { errors: found, input } = checkDraft(draft, new Date());
    flushSync(() => {
      setSubmitted(true);
      setFailure(undefined);
    });
    if (Object.keys(found).length > 0) {
      const invalid = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
      const target = invalid?.matches('fieldset')
        ? invalid.querySelector<HTMLElement>('input, select')
        : invalid;
      target?.focus();
      return;
    }

    setSending(true);
    try {
      await api.createSubmission(input);
      sessionStorage.removeItem(storageKey);
      router.replace('/share/done');
    } catch (error) {
      setFailure(error);
      setSending(false);
    }
  };

  const message = failure
    ? readableError(failure)
    : (errors.open ?? (Object.keys(errors).length > 0 ? '還有欄位需要修正，請看標示紅字的地方。' : ''));

  const halls: Hall[] = from === 'salary' ? ['salary', 'interview'] : ['interview', 'salary'];

  return (
    <form ref={formRef} noValidate onSubmit={handleSubmit} className="space-y-4">
      <section className="space-y-6 rounded-[var(--radius-lg)] border bg-card p-5 md:p-6">
        <h2 className="text-lg font-bold">公司與職務</h2>
        <Field
          id="company"
          label="公司"
          hint={
            draft.company?.id === null
              ? '這家公司會在你的投稿通過審核後加入公司清單。'
              : '先輸入公司名稱再從清單選擇；找不到時，點清單最下面的「新增」。'
          }
          error={errors.company}
        >
          {(props) => (
            <CompanyPicker
              {...props}
              allowNew
              value={draft.company}
              onChange={(company) => update({ company })}
            />
          )}
        </Field>
        <Field id="role" label="職稱" hint="選最接近的一項，用來分類和統計；都不合適時選「其他職務」。" error={errors.role}>
          {(props) => (
            <RolePicker
              {...props}
              roles={roles}
              value={draft.roleSlug}
              onChange={(roleSlug) => update({ roleSlug })}
            />
          )}
        </Field>
        <Field
          id="jobTitle"
          label="職務"
          hint="同一家公司滿 3 位作者公開面試心得後，才會顯示職務與工作地點。職務特殊到能認出是你時，請改用通用的說法。"
          error={errors.jobTitle}
        >
          {(props) => (
            <Input
              {...props}
              autoComplete="off"
              maxLength={50}
              value={draft.jobTitle}
              onChange={(event) => update({ jobTitle: event.target.value })}
              placeholder="例如：資深會計"
            />
          )}
        </Field>
        <Field id="city" label="工作地點" optional error={errors.city}>
          {(props) => (
            <Input
              {...props}
              autoComplete="off"
              maxLength={20}
              value={draft.city}
              onChange={(event) => update({ city: event.target.value })}
              placeholder="例如：台中市"
            />
          )}
        </Field>
      </section>

      {halls.map((hall) => {
        const open = draft.open[hall];
        const { title, description } = PARTS[hall];
        return (
          <section
            key={hall}
            data-hall={hall}
            aria-labelledby={`${hall}-title`}
            className="rounded-[var(--radius-lg)] border border-l-4 border-l-hall bg-card p-5 md:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id={`${hall}-title`} className="text-lg font-bold">
                  {title}
                  {from && from !== hall && (
                    <span className="text-sm font-normal text-muted-foreground">（選填）</span>
                  )}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">{description}</p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-expanded={open}
                aria-label={open ? `不填${title}` : `填寫${title}`}
                onClick={() => update({ open: { ...draft.open, [hall]: !open } })}
              >
                {open ? <X /> : <Plus />} {open ? '不填' : '填寫'}
              </Button>
            </div>
            {open && (
              <div className="mt-6 space-y-6">
                {hall === 'interview' ? (
                  <InterviewFields
                    value={draft.interview}
                    onChange={(patch) => update({ interview: { ...draft.interview, ...patch } })}
                    errors={errors}
                    years={years}
                  />
                ) : (
                  <SalaryFields
                    value={draft.salary}
                    onChange={(patch) => update({ salary: { ...draft.salary, ...patch } })}
                    errors={errors}
                    years={years}
                  />
                )}
              </div>
            )}
          </section>
        );
      })}

      <section className="space-y-4 rounded-[var(--radius-lg)] border bg-card p-5 md:p-6">
        <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted-foreground">
          <li>公開頁面不會顯示你的暱稱、Email 或確切時間；面試和薪資會分開公開，不會互相連結。</li>
          <li>兩個都填時，薪資會在通過後的 1 到 7 天內才公開，避免兩邊同時出現而被看出是同一人。</li>
          <li>
            送出即表示這是你的親身經歷，並同意
            <Link href="/guidelines" target="_blank" className="text-primary underline underline-offset-2">
              投稿與檢舉規範
            </Link>
            與
            <Link href="/terms" target="_blank" className="text-primary underline underline-offset-2">
              服務條款
            </Link>
            。
          </li>
        </ul>
        <FormError message={message} />
        {failure instanceof ApiRequestError && failure.status === 401 && (
          <p className="text-sm">
            <Link
              href={`/login?from=${encodeURIComponent(from ? `/share?from=${from}` : '/share')}`}
              className="font-semibold text-primary underline underline-offset-4"
            >
              重新登入
            </Link>
            ，填好的內容會保留在這個分頁。
          </p>
        )}
        <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={sending}>
          {sending && <Loader2 className="animate-spin" />} 送出審核
        </Button>
      </section>
    </form>
  );
}
