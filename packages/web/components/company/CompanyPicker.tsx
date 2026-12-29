'use client';

import { useState } from 'react';
import type { CompanySearchItem, RegisteredCompanyItem } from '@careerpilot/shared';
import { Combobox } from '@/components/ui/combobox';
import { CompanyOption } from './CompanyOption';
import { useCompanySearch } from './useCompanySearch';

/** id 為 null 表示資料庫沒有、由投稿者新增的公司 */
export interface CompanyChoice {
  id: number | null;
  name: string;
}

/** 站上的公司、財政部登記的公司，或自己輸入的名稱 */
interface Option {
  name: string;
  company?: CompanySearchItem;
  registered?: RegisteredCompanyItem;
}

interface CompanyPickerProps {
  id: string;
  value: CompanyChoice | null;
  onChange: (value: CompanyChoice | null) => void;
  /** 允許新增資料庫沒有的公司 */
  allowNew?: boolean;
  required?: boolean;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
}

/** 表單用的公司欄位；選取後再改字會清掉選取，避免送出的公司與畫面不符。 */
export function CompanyPicker({ value, onChange, allowNew, ...inputProps }: CompanyPickerProps) {
  const [query, setQuery] = useState(value?.name ?? '');
  const { term, items, registered, loading, error } = useCompanySearch(value ? '' : query, allowNew);
  // 表單只選公司；列出部門會讓人以為可以選部門
  const companies = items.filter(({ matchedDepartment }) => matchedDepartment === null);

  const choose = (choice: CompanyChoice) => {
    setQuery(choice.name);
    onChange(choice);
  };

  const options: Option[] = [
    ...companies.map((company) => ({ name: company.name, company })),
    ...registered.map((item) => ({ name: item.name, registered: item })),
  ];
  const canCreate = allowNew && !loading && !error && term.length >= 2 && !options.some(({ name }) => name === term);

  return (
    <Combobox<Option>
      {...inputProps}
      placeholder="公司名稱或股票代號"
      query={query}
      onQueryChange={(next) => {
        setQuery(next);
        if (value) onChange(null);
      }}
      items={canCreate ? [...options, { name: term }] : options}
      loading={loading}
      getKey={(option) => option.company?.id ?? option.registered?.taxId ?? 'new'}
      renderItem={({ company, registered, name }) =>
        company ? (
          <CompanyOption company={company} />
        ) : registered ? (
          <span className="flex items-baseline justify-between gap-3">
            <span className="min-w-0">
              <span className="font-medium text-foreground">{name}</span>
              <span className="block text-xs text-muted-foreground">財政部登記　統編 {registered.taxId}</span>
            </span>
            <span className="shrink-0 text-xs text-muted-foreground">{registered.industry}</span>
          </span>
        ) : (
          <span>
            找不到？新增「<span className="font-medium">{name}</span>」
          </span>
        )
      }
      onSelect={({ company, name }) => choose({ id: company?.id ?? null, name })}
      emptyMessage={term && !loading ? (error ?? '找不到符合的公司') : undefined}
    />
  );
}
