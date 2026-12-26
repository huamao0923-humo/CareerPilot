'use client';

import { useState } from 'react';
import { Combobox } from '@/components/ui/combobox';
import { CompanyOption } from './CompanyOption';
import { useCompanySearch } from './useCompanySearch';

/** id 為 null 表示資料庫沒有、由投稿者新增的公司 */
export interface CompanyChoice {
  id: number | null;
  name: string;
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
  const { term, items, loading, error } = useCompanySearch(value ? '' : query);
  // 表單只選公司；列出部門會讓人以為可以選部門
  const companies = items.filter(({ matchedDepartment }) => matchedDepartment === null);

  const choose = (choice: CompanyChoice) => {
    setQuery(choice.name);
    onChange(choice);
  };

  const options = companies.map((company) => ({ company, name: company.name }));
  const canCreate = allowNew && !loading && !error && term.length >= 2 && !companies.some((c) => c.name === term);

  return (
    <Combobox<{ company: (typeof items)[number] | null; name: string }>
      {...inputProps}
      placeholder="公司名稱或股票代號"
      query={query}
      onQueryChange={(next) => {
        setQuery(next);
        if (value) onChange(null);
      }}
      items={canCreate ? [...options, { company: null, name: term }] : options}
      loading={loading}
      getKey={(option) => option.company?.id ?? 'new'}
      renderItem={({ company, name }) =>
        company ? (
          <CompanyOption company={company} />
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
