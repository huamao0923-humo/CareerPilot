'use client';

import { useId, useState } from 'react';
import type { AdminCompany } from '@careerpilot/shared';
import { CompanyPicker, type CompanyChoice } from '@/components/company/CompanyPicker';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { api } from '@/lib/api';
import { ActionDialog, FormProblem } from './ActionDialog';

/** 頁面上放一份 <datalist id={INDUSTRY_LIST_ID}>，所有編輯視窗共用 */
export const INDUSTRY_LIST_ID = 'admin-industries';

export function CompanyActions({ company }: { company: AdminCompany }) {
  return (
    <div className="flex gap-2">
      <EditCompany company={company} />
      {company.status === 'PENDING' && (
        <>
          <MergeCompany company={company} />
          <ActionDialog
            trigger="公開"
            title="公開這家公司？"
            description={`「${company.name}」會出現在搜尋與列表。請先確認名稱正確，而且站上沒有同一家公司。`}
            submitLabel="公開"
            onSubmit={async () => {
              await api.activateCompany(company.id);
              return `已公開：${company.name}`;
            }}
          />
        </>
      )}
    </div>
  );
}

function EditCompany({ company }: { company: AdminCompany }) {
  const id = useId();
  const text = (form: FormData, name: string) => String(form.get(name) ?? '').trim();
  return (
    <ActionDialog
      trigger="編輯"
      title="編輯公司"
      description="改過的欄位以這裡為準，之後重新匯入資料也不會被覆蓋。前台最多 5 分鐘後更新。"
      submitLabel="儲存"
      onSubmit={async (form) => {
        await api.editCompany(company.id, {
          ...(company.taxId === null && { name: text(form, 'name') }),
          shortName: text(form, 'shortName'),
          industry: text(form, 'industry'),
          websiteUrl: text(form, 'websiteUrl'),
        });
        return `已儲存：${company.name}`;
      }}
    >
      {company.taxId === null ? (
        <Field id={`${id}-name`} name="name" label="公司名稱" defaultValue={company.name} maxLength={200} required />
      ) : (
        <p className="text-sm">
          <span className="font-semibold">{company.name}</span>
          <span className="block text-xs text-muted-foreground">統編 {company.taxId}，以登記名稱為準，不能改名</span>
        </p>
      )}
      <Field id={`${id}-short`} name="shortName" label="簡稱" defaultValue={company.shortName} maxLength={100} />
      <Field
        id={`${id}-industry`}
        name="industry"
        label="產業"
        defaultValue={company.industry}
        maxLength={50}
        list={INDUSTRY_LIST_ID}
        hint="盡量選現有的分類。輸入新名稱會在前台的產業篩選多出一項。"
      />
      <Field id={`${id}-url`} name="websiteUrl" label="官方網站" defaultValue={company.websiteUrl} maxLength={300} />
    </ActionDialog>
  );
}

interface FieldProps extends Omit<React.ComponentProps<typeof Input>, 'defaultValue'> {
  id: string;
  label: string;
  defaultValue: string | null;
  hint?: string;
}

function Field({ id, label, defaultValue, hint, ...props }: FieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        autoComplete="off"
        defaultValue={defaultValue ?? ''}
        aria-describedby={hint && `${id}-hint`}
        {...props}
      />
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
}

function MergeCompany({ company }: { company: AdminCompany }) {
  const id = useId();
  const [target, setTarget] = useState<CompanyChoice | null>(null);
  return (
    <ActionDialog
      trigger="合併"
      title="併入既有的公司"
      description={`網友新增的「${company.name}」如果就是站上已有的公司，可以併過去。投稿與回報會一起移過去，這一筆會刪除，無法復原。`}
      submitLabel="合併"
      destructive
      onSubmit={async () => {
        if (!target?.id) throw new FormProblem('請從清單選擇要併入的公司');
        await api.mergeCompany(company.id, target.id);
        return `已併入：${target.name}`;
      }}
    >
      <div className="space-y-2 pb-40">
        <Label htmlFor={id}>併入哪一家</Label>
        <CompanyPicker id={id} value={target} onChange={setTarget} required />
      </div>
    </ActionDialog>
  );
}
