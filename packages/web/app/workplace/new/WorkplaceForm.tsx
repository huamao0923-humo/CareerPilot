'use client';

import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import type { CompanyRef, MyWorkplace, WorkplaceAnswer, WorkplaceEmployment } from '@careerpilot/shared';
import { Choices, Field } from '@/app/share/Field';
import { FormError } from '@/components/blocks/FormError';
import { CompanyPicker } from '@/components/company/CompanyPicker';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { ApiRequestError, readableError } from '@/lib/api-error';
import { RECORDS_HREF } from '@/lib/profile';
import { buildHref } from '@/lib/search-params';
import { checkWorkplace, draftFor, WORKPLACE_EMPLOYMENT_LABEL, WORKPLACE_THEMES } from '@/lib/workplace';

const EMPLOYMENTS = Object.entries(WORKPLACE_EMPLOYMENT_LABEL) as Array<[WorkplaceEmployment, string]>;

interface WorkplaceFormProps {
  company: CompanyRef | null;
  mine: MyWorkplace[];
  emailVerified: boolean;
}

export function WorkplaceForm({ company, mine, emailVerified }: WorkplaceFormProps) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [draft, setDraft] = useState(() => draftFor(company, mine));
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState<unknown>();

  // 第一次送出前不顯示錯誤，之後隨選擇即時更新
  const errors = submitted ? checkWorkplace(draft).errors : {};
  const isEdit = mine.some((report) => report.company.id === draft.company?.id);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const { errors: found, companyId, input } = checkWorkplace(draft);
    flushSync(() => {
      setSubmitted(true);
      setFailure(undefined);
    });
    if (Object.keys(found).length > 0) {
      const invalid = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
      const target = invalid?.matches('fieldset') ? invalid.querySelector<HTMLElement>('input') : invalid;
      target?.focus();
      return;
    }
    setSaving(true);
    try {
      if (companyId === null) {
        await api.createWorkplace({ ...input, newCompanyName: draft.company!.name });
      } else {
        await api.saveWorkplace(companyId, input);
      }
      toast.success('已儲存，謝謝你的回報');
      router.replace(`${RECORDS_HREF}#workplace`);
    } catch (error) {
      setFailure(error);
      setSaving(false);
    }
  };

  const message = failure
    ? readableError(failure)
    : errors.company || errors.employment
      ? '還有欄位需要修正，請看標示紅字的地方。'
      : (errors.answers ?? '');

  return (
    <form ref={formRef} noValidate onSubmit={handleSubmit} className="space-y-8">
      <div className="space-y-6">
        <Field
          id="company"
          label="公司"
          hint={
            draft.company?.id === null
              ? '這家公司會在你的回報通過審核後加入公司清單。'
              : '先輸入公司名稱再從清單選擇；找不到時，點清單最下面的「新增」。'
          }
          error={errors.company}
        >
          {(props) => (
            <CompanyPicker
              {...props}
              allowNew
              value={draft.company}
              onChange={(value) =>
                setDraft((current) => {
                  // 換成填過的公司，或離開填過的公司時，回答跟著換；否則保留已經點好的
                  const known = (id?: number | null) => mine.some((report) => report.company.id === id);
                  return known(value?.id) || known(current.company?.id)
                    ? draftFor(value, mine)
                    : { ...current, company: value };
                })
              }
            />
          )}
        </Field>
        {isEdit && (
          <p role="status" className="rounded-[var(--radius)] bg-accent px-4 py-3 text-sm leading-relaxed">
            你回報過這家公司，已帶出上次的回答。修改後會重新審核。
          </p>
        )}
        <Choices
          id="employment"
          label="你和這家公司的關係"
          hint="離職超過 3 年的請不要回報，公司可能已經不一樣了。"
          options={EMPLOYMENTS}
          value={draft.employment}
          onChange={(employment) => setDraft((current) => ({ ...current, employment }))}
          error={errors.employment}
          className="grid-cols-2"
        />
      </div>

      {WORKPLACE_THEMES.map(({ title, questions }) => (
        <section key={title} className="space-y-6 border-t pt-6">
          <h2 className="text-lg font-bold">{title}</h2>
          {questions.map(({ id, ask, options }) => (
            <Choices<WorkplaceAnswer | ''>
              key={id}
              id={id}
              label={ask}
              options={[['YES', options.YES], ['PARTLY', options.PARTLY], ['NO', options.NO], ['', '不清楚']]}
              value={draft.answers[id] ?? ''}
              onChange={(answer) =>
                setDraft((current) => ({ ...current, answers: { ...current.answers, [id]: answer || undefined } }))
              }
              className="grid-cols-2 sm:grid-cols-4"
            />
          ))}
        </section>
      ))}

      <div className="space-y-1.5 rounded-[var(--radius)] bg-muted p-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          送出就是同意匿名計入統計。審核員看得到內容，看不到你的暱稱和 Email；同一題滿 3 人回答才顯示結果，滿 5
          人才顯示比例。之後可以隨時修改或刪除。
        </p>
        {!emailVerified && (
          <p className="font-medium text-warning">你的 Email 還沒驗證，驗證後才會送審核並計入統計。</p>
        )}
      </div>

      <FormError message={message} />
      {failure instanceof ApiRequestError && failure.status === 401 && (
        <Link
          href={`/login?from=${encodeURIComponent(buildHref('/workplace/new', { company: draft.company?.id ?? undefined }))}`}
          className="block text-sm font-semibold text-primary underline underline-offset-4"
        >
          重新登入
        </Link>
      )}
      <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={saving}>
        {saving && <Loader2 className="animate-spin" />} {isEdit ? '儲存修改' : '送出回報'}
      </Button>
    </form>
  );
}
