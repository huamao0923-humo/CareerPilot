'use client';

import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Loader2 } from 'lucide-react';
import type { MyExperience } from '@careerpilot/shared';
import { Field, FieldGroup } from '@/app/share/Field';
import { FormError } from '@/components/blocks/FormError';
import { CompanyPicker } from '@/components/company/CompanyPicker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { api } from '@/lib/api';
import { readableError } from '@/lib/api-error';
import { checkExperience, DESCRIPTION_MAX, experienceDraft, type ExperienceDraft } from '@/lib/profile';

/** 後端接受的最早年份 */
const FIRST_YEAR = 1950;
const MONTHS = Array.from({ length: 12 }, (_, index) => String(index + 1).padStart(2, '0'));

interface ExperienceFormProps {
  /** 沒有就是新增 */
  saved?: MyExperience;
  /** 'YYYY-MM' */
  thisMonth: string;
  onSaved: (experience: MyExperience) => void;
  onCancel: () => void;
}

export function ExperienceForm({ saved, thisMonth, onSaved, onCancel }: ExperienceFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [draft, setDraft] = useState(() => experienceDraft(saved));
  const [submitted, setSubmitted] = useState(false);
  const [failure, setFailure] = useState('');
  const [saving, setSaving] = useState(false);
  // 第一次送出前不顯示錯誤，之後隨輸入即時更新
  const errors = submitted ? checkExperience(draft, thisMonth).errors : {};

  const update = (patch: Partial<ExperienceDraft>) => setDraft((current) => ({ ...current, ...patch }));

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const { errors: found, input } = checkExperience(draft, thisMonth);
    flushSync(() => {
      setSubmitted(true);
      setFailure('');
    });
    if (Object.keys(found).length > 0) {
      const invalid = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
      const target = invalid?.matches('fieldset') ? invalid.querySelector<HTMLElement>('select') : invalid;
      target?.focus();
      return;
    }
    setSaving(true);
    try {
      onSaved(await (saved ? api.updateExperience(saved.id, input) : api.addExperience(input)));
    } catch (cause) {
      setFailure(readableError(cause));
      setSaving(false);
    }
  };

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={handleSubmit}
      aria-label={saved ? '修改工作經歷' : '新增工作經歷'}
      className="space-y-6"
    >
      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="companyName" label="公司" error={errors.companyName}>
          {(props) => (
            <CompanyPicker
              {...props}
              allowNew
              value={draft.companyName ? { id: null, name: draft.companyName } : null}
              onChange={(company) => update({ companyName: company?.name ?? '' })}
            />
          )}
        </Field>
        <Field id="jobTitle" label="職務" error={errors.jobTitle}>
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
        <MonthField
          id="startMonth"
          label="到職時間"
          lastYear={Number(thisMonth.slice(0, 4))}
          year={draft.startYear}
          month={draft.startMonth}
          onChange={(startYear, startMonth) => update({ startYear, startMonth })}
          error={errors.startMonth}
        />
        <div className="space-y-3">
          {!draft.isCurrent && (
            <MonthField
              id="endMonth"
              label="離職時間"
              lastYear={Number(thisMonth.slice(0, 4))}
              year={draft.endYear}
              month={draft.endMonth}
              onChange={(endYear, endMonth) => update({ endYear, endMonth })}
              error={errors.endMonth}
            />
          )}
          <label className="flex min-h-11 w-fit cursor-pointer items-center gap-2.5 text-sm">
            <input
              type="checkbox"
              checked={draft.isCurrent}
              onChange={(event) => update({ isCurrent: event.target.checked })}
              className="size-4 accent-primary"
            />
            目前還在這裡工作
          </label>
        </div>
      </div>
      <Field id="description" label="工作內容" optional error={errors.description}>
        {(props) => (
          <Textarea
            {...props}
            maxLength={DESCRIPTION_MAX}
            value={draft.description}
            onChange={(event) => update({ description: event.target.value })}
            placeholder="負責的工作、做出的成果"
          />
        )}
      </Field>
      <FormError message={failure} />
      <div className="flex gap-2">
        <Button type="submit" disabled={saving}>
          {saving && <Loader2 className="animate-spin" />} 儲存
        </Button>
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
          取消
        </Button>
      </div>
    </form>
  );
}

interface MonthFieldProps {
  id: string;
  label: string;
  lastYear: number;
  year: string;
  month: string;
  onChange: (year: string, month: string) => void;
  error?: string;
}

function MonthField({ id, label, lastYear, year, month, onChange, error }: MonthFieldProps) {
  return (
    <FieldGroup id={id} label={label} error={error}>
      <div className="grid grid-cols-2 gap-3">
        <Select aria-label={`${label}：年`} value={year} onChange={(event) => onChange(event.target.value, month)}>
          <option value="" disabled>
            年
          </option>
          {Array.from({ length: lastYear - FIRST_YEAR + 1 }, (_, index) => lastYear - index).map((option) => (
            <option key={option} value={option}>
              {option} 年
            </option>
          ))}
        </Select>
        <Select aria-label={`${label}：月`} value={month} onChange={(event) => onChange(year, event.target.value)}>
          <option value="" disabled>
            月
          </option>
          {MONTHS.map((option) => (
            <option key={option} value={option}>
              {Number(option)} 月
            </option>
          ))}
        </Select>
      </div>
    </FieldGroup>
  );
}
