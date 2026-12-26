import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Paginated } from '@careerpilot/shared';
import { buttonVariants } from '@/components/ui/button';

interface PaginationProps {
  meta: Paginated<unknown>['meta'];
  /** 目前頁面路徑，例如 /companies */
  pathname: string;
  /** 換頁時要保留的篩選條件；空值會略過 */
  params?: Record<string, string | undefined>;
  /** 清單不在頁首時，換頁後要停在哪個區塊的 id */
  hash?: string;
}

export function Pagination({ meta: { page, lastPage }, pathname, params = {}, hash }: PaginationProps) {
  if (lastPage <= 1) return null;

  const hrefFor = (target: number) => {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) if (value) search.set(key, value);
    if (target > 1) search.set('page', String(target));
    return `${pathname}${search.size > 0 ? `?${search}` : ''}${hash ? `#${hash}` : ''}`;
  };
  const linkClass = buttonVariants({ variant: 'outline', size: 'sm' });

  return (
    <nav aria-label="分頁" className="mt-8 flex items-center justify-center gap-4">
      {page > 1 && (
        <Link href={hrefFor(page - 1)} rel="prev" className={linkClass}>
          <ChevronLeft /> 上一頁
        </Link>
      )}
      <span className="text-sm tabular-nums text-muted-foreground">
        第 {page} / {lastPage} 頁
      </span>
      {page < lastPage && (
        <Link href={hrefFor(page + 1)} rel="next" className={linkClass}>
          下一頁 <ChevronRight />
        </Link>
      )}
    </nav>
  );
}
