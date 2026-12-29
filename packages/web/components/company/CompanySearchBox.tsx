'use client';

import { useId, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Combobox } from '@/components/ui/combobox';
import { HALLS, companyHref, type Hall } from '@/lib/halls';
import { CompanyOption } from './CompanyOption';
import { useCompanySearch } from './useCompanySearch';

interface CompanySearchBoxProps {
  /** 選取公司後要開的分頁；不給則到總覽 */
  tab?: Hall;
  defaultQuery?: string;
  className?: string;
  /** 指定直接送出時的搜尋館別。 */
  searchHall?: Hall;
}

/** 選取建議時開啟公司分頁，直接送出時使用指定的搜尋館別。 */
export function CompanySearchBox({ tab, defaultQuery = '', className, searchHall }: CompanySearchBoxProps) {
  const id = useId();
  const router = useRouter();
  const [query, setQuery] = useState(defaultQuery);
  const { term, items, loading, error } = useCompanySearch(query);

  return (
    <form
      role="search"
      className={className}
      onSubmit={(event) => {
        event.preventDefault();
        const path = searchHall ? HALLS[searchHall].href : '/companies';
        router.push(term ? `${path}?q=${encodeURIComponent(term)}` : path);
      }}
    >
      <div className="flex gap-2">
        <Combobox
          id={id}
          className="min-w-0 flex-1"
          inputSize="lg"
          aria-label="搜尋公司"
          placeholder={
            searchHall === 'interview'
              ? '輸入公司、職稱或職務'
              : searchHall === 'salary'
                ? '輸入公司名稱查薪資'
                : '公司、股票代號或部門'
          }
          maxLength={50}
          enterKeyHint="search"
          query={query}
          onQueryChange={setQuery}
          items={items}
          loading={loading}
          getKey={(company) => company.id}
          renderItem={(company) => <CompanyOption company={company} />}
          onSelect={(company) => router.push(companyHref(company.id, tab))}
          emptyMessage={term && !loading ? (error ?? '找不到符合的公司') : undefined}
        />
        <Button type="submit" size="lg" className="px-5">
          搜尋
        </Button>
      </div>
    </form>
  );
}
