'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { formatWan } from '@/lib/format';
import { companyHref } from '@/lib/halls';

interface SalaryRow {
  id: number;
  name: string;
  stockCode: string | null;
  median: number;
  average: number | null;
}

export function SalaryBars({ rows }: { rows: SalaryRow[] }) {
  const list = useRef<HTMLOListElement>(null);
  const [compare, setCompare] = useState(false);
  const highest = Math.max(...rows.map(({ median, average }) => Math.max(median, compare ? average ?? 0 : 0)), 1);

  useEffect(() => {
    const node = list.current;
    if (!node || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      node.classList.add('bars-enter');
      observer.disconnect();
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="salary-bars" data-compare={compare}>
      {rows.some(({ average }) => average !== null) && (
        <div className="bar-tools">
          <div aria-hidden className="bar-key">
            <span>中位數</span>
            {compare && <span>平均數</span>}
          </div>
          <button type="button" role="switch" aria-checked={compare} onClick={() => setCompare(!compare)}>
            對照平均年薪 <span aria-hidden />
          </button>
        </div>
      )}
      <ol ref={list} aria-label="按年薪中位數由高到低排列">
        {rows.map(({ id, name, stockCode, median, average }, i) => (
          <li key={id}>
            <Link href={companyHref(id, 'salary')}>
              <span className="rank">{i + 1}</span>
              <span>{name}<small>{stockCode}</small></span>
              <span className="bar-pair" aria-hidden>
                <span className="meter"><span style={{ width: `${100 * median / highest}%` }} /></span>
                {compare && (
                  <span className="meter average">
                    {average !== null && <span style={{ width: `${100 * average / highest}%` }} />}
                  </span>
                )}
              </span>
              <span className="bar-values">
                <strong><span className="sr-only">年薪中位數</span>{formatWan(median)}</strong>
                {compare && (
                  <strong className="average">
                    <span className="sr-only">平均年薪</span>{average === null ? '未公布' : formatWan(average)}
                  </strong>
                )}
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
