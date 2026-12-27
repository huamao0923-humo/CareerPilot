'use client';

import { useState } from 'react';
import Link from 'next/link';
import { TrendingUp } from 'lucide-react';
import { HALLS, type Hall } from '@/lib/halls';
import { CompanySearchBox } from './CompanySearchBox';

const scopes = [
  { label: '找公司', hall: undefined },
  { label: '找面試', hall: 'interview' },
  { label: '查薪資', hall: 'salary' },
] as const;

export function HomeSearch() {
  const [hall, setHall] = useState<Hall>();
  const path = hall ? HALLS[hall].href : '/companies';
  return (
    <div className="home-search">
      <h2 className="sr-only">查一家公司</h2>
      <div className="search-switch" data-hall-scope={hall ?? 'company'} role="group" aria-label="搜尋範圍">
        {scopes.map((scope) => (
          <button
            key={scope.label}
            type="button"
            aria-pressed={scope.hall === hall}
            onClick={() => setHall(scope.hall)}
          >
            {scope.label}
          </button>
        ))}
      </div>
      <CompanySearchBox tab={hall} searchHall={hall} className="search-capsule" />
      <div className="quick-links">
        <span>
          <TrendingUp aria-hidden size={16} />
          快速搜尋
        </span>
        {['台積電', '聯發科', '鴻海', '台達電'].map((name) => (
          <Link key={name} href={`${path}?q=${encodeURIComponent(name)}`}>
            {name}
          </Link>
        ))}
      </div>
    </div>
  );
}
