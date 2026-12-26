'use client';

import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import type { ProgressOutcome, SalaryTiming, SaveProgress, WaitBand } from '@careerpilot/shared';
import { Choices, Field } from '@/app/share/Field';
import { FormError } from '@/components/blocks/FormError';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { ApiRequestError, readableError } from '@/lib/api-error';
import { formatMonth } from '@/lib/format';
import {
  checkProgress,
  needsWaitBand,
  oldestWaitingDate,
  PROGRESS_OUTCOME_LABEL,
  recentMonths,
  SALARY_TIMING_LABEL,
  WAIT_BAND_LABEL,
  type ProgressDraft,
} from '@/lib/progress';

const WAIT_BANDS = Object.entries(WAIT_BAND_LABEL) as Array<[WaitBand, string]>;
const TIMINGS: Array<[SalaryTiming | '', string]> = [
  ...(Object.entries(SALARY_TIMING_LABEL) as Array<[SalaryTiming, string]>),
  ['', '不回答'],
];

export interface ProgressFieldsProps {
  draft: ProgressDraft;
  update: (patch: Partial<ProgressDraft>) => void;
  errors: Record<string, string>;
}

interface ProgressFormProps {
  initial: ProgressDraft;
  /** 台灣今天的日期 'YYYY-MM-DD' */
  today: string;
  outcomes: ProgressOutcome[];
  emailVerified: boolean;
  submitLabel: string;
  /** 登入過期時，重新登入後要回到的地址 */
  returnTo: (draft: ProgressDraft) => string;
  /** 儲存成功後由呼叫端換頁或關閉；失敗時拋出錯誤 */
  onSave: (input: SaveProgress) => Promise<void>;
  /** 排在結果前面的欄位（公司、職務、關卡）；修改既有紀錄時不給 */
  children?: (props: ProgressFieldsProps) => React.ReactNode;
}

/** 新增與修改共用。全部點選，沒有文字欄。 */
export function ProgressForm({
  initial,
  today,
  outcomes,
  emailVerified,
  submitLabel,
  returnTo,
  onSave,
  children,
}: ProgressFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [draft, setDraft] = useState(initial);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState<unknown>();

  // 第一次送出前不顯示錯誤，之後隨選擇即時更新
  const errors = submitted ? checkProgress(draft, today, initial).errors : {};
  const update = (patch: Partial<ProgressDraft>) => setDraft((current) => ({ ...current, ...patch }));

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const { errors: found, input } = checkProgress(draft, today, initial);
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
      await onSave(input);
    } catch (error) {
      setFailure(error);
      setSaving(false);
    }
  };

  const months = recentMonths(today);
  // 兩年前的舊紀錄也要能選回原本的月份
  if (initial.month && !months.includes(initial.month)) months.push(initial.month);

  const message = failure
    ? readableError(failure)
    : Object.keys(errors).length > 0
      ? '還有欄位需要修正，請看標示紅字的地方。'
      : '';

  return (
    <form ref={formRef} noValidate onSubmit={handleSubmit} className="space-y-6">
      {children?.({ draft, update, errors })}
      <Choices
        id="outcome"
        label="結果"
        options={outcomes.map((outcome) => [outcome, PROGRESS_OUTCOME_LABEL[outcome]])}
        value={draft.outcome}
        onChange={(outcome) => update({ outcome })}
        error={errors.outcome}
        className="grid-cols-2 sm:grid-cols-3"
      />
      {draft.outcome === 'WAITING' && (
        <Field
          id="waitingSince"
          label="從哪一天開始等"
          hint="投履歷、測驗或面試那天，用來算已經等了幾天。只有你看得到。"
          error={errors.waitingSince}
        >
          {(props) => (
            <Input
              {...props}
              type="date"
              min={oldestWaitingDate(today)}
              max={today}
              value={draft.waitingSince}
              onChange={(event) => update({ waitingSince: event.target.value })}
              className="max-w-60"
            />
          )}
        </Field>
      )}
      {draft.outcome && draft.outcome !== 'WAITING' && (
        <Field id="month" label="哪個月投履歷、測驗或面試" error={errors.month}>
          {(props) => (
            <Select {...props} value={draft.month} onChange={(event) => update({ month: event.target.value })}>
              <option value="" disabled>
                選擇月份
              </option>
              {months.map((month) => (
                <option key={month} value={month}>
                  {formatMonth(month)}
                </option>
              ))}
            </Select>
          )}
        </Field>
      )}
      {needsWaitBand(draft.outcome) && (
        <Choices
          id="waitBand"
          label="等多久收到結果"
          options={WAIT_BANDS}
          value={draft.waitBand}
          onChange={(waitBand) => update({ waitBand })}
          error={errors.waitBand}
          className="grid-cols-2 sm:grid-cols-4"
        />
      )}
      <Choices
        id="salaryTiming"
        label="公司在哪一關才說薪資（選填）"
        options={TIMINGS}
        value={draft.salaryTiming}
        onChange={(salaryTiming) => update({ salaryTiming })}
        className="grid-cols-2 sm:grid-cols-3"
      />

      <div className="rounded-[var(--radius)] bg-muted p-4">
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold">
          <input
            type="checkbox"
            checked={draft.shareInStats}
            onChange={(event) => update({ shareInStats: event.target.checked })}
            aria-describedby="share-hint"
            className="size-5 shrink-0 accent-primary"
          />
          我同意把這筆匿名計入統計
        </label>
        <div id="share-hint" className="mt-1 space-y-1.5 text-sm leading-relaxed text-muted-foreground">
          <p>不勾選的話，只有你自己看得到，審核員也看不到。</p>
          <p>
            勾選後，審核員會看到這筆的內容，但看不到你的暱稱和 Email。通過後只併入公司、職務與同產業的統計，單筆不會公開；公司滿
            3 人才顯示等待時間，滿 5 人才顯示比例。之後可以隨時取消。
          </p>
          {draft.shareInStats && !emailVerified && (
            <p className="font-medium text-warning">你的 Email 還沒驗證，驗證後才會送審核並計入統計。</p>
          )}
        </div>
      </div>

      <FormError message={message} />
      {failure instanceof ApiRequestError && failure.status === 401 && (
        <Link
          href={`/login?from=${encodeURIComponent(returnTo(draft))}`}
          className="block text-sm font-semibold text-primary underline underline-offset-4"
        >
          重新登入
        </Link>
      )}
      <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={saving}>
        {saving && <Loader2 className="animate-spin" />} {submitLabel}
      </Button>
    </form>
  );
}
