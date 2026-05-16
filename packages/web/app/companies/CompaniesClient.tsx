'use client';

import { useCallback, useEffect, useMemo, useState, useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { SearchX, Loader2 } from 'lucide-react';
import CompanyCard from '@/components/company/CompanyCard';
import CompanyFilterPanel, {
  FilterChip,
  type IndustryFacet,
} from '@/components/company/CompanyFilterPanel';
import CompanySortBar, {
  type SortValue,
  type ViewMode,
} from '@/components/company/CompanySortBar';
import { EmptyState } from '@/components/blocks/EmptyState';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ListCompany {
  id: number;
  name: string;
  industry?: string;
  overallRating: number;
  reviewCount: number;
  avgSalary: number;
  salarySatisfaction: number;
}

interface ListResponse {
  data: ListCompany[];
  meta: { total: number; page: number; lastPage: number; limit: number };
}

interface Props {
  initialFacets: IndustryFacet[];
  initialResult: ListResponse;
  initialIndustries: string[];
  initialMinRating: number;
  initialSort: SortValue;
  initialPage: number;
}

const LIMIT = 12;

export default function CompaniesClient({
  initialFacets,
  initialResult,
  initialIndustries,
  initialMinRating,
  initialSort,
  initialPage,
}: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  const [result, setResult] = useState<ListResponse>(initialResult);
  const [view, setView] = useState<ViewMode>('grid');
  const [loading, setLoading] = useState(false);

  // Read state from URL (single source of truth)
  const industries = useMemo(() => {
    const raw = searchParams.get('industries');
    return raw ? raw.split(',').filter(Boolean) : initialIndustries;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const minRating = useMemo(() => {
    const raw = searchParams.get('minRating');
    return raw ? parseFloat(raw) : initialMinRating;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const sort = useMemo<SortValue>(() => {
    const raw = searchParams.get('sort');
    if (raw === 'rating' || raw === 'salary' || raw === 'newest' || raw === 'popular') return raw;
    return initialSort;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const page = useMemo(() => {
    const raw = searchParams.get('page');
    return raw ? parseInt(raw, 10) || 1 : initialPage;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const updateUrl = useCallback(
    (next: {
      industries?: string[];
      minRating?: number;
      sort?: SortValue;
      page?: number;
    }) => {
      const params = new URLSearchParams(searchParams.toString());
      const merged = {
        industries: next.industries ?? industries,
        minRating: next.minRating ?? minRating,
        sort: next.sort ?? sort,
        page: next.page ?? 1, // 改任何 filter 都回到第 1 頁
      };
      if (merged.industries.length) params.set('industries', merged.industries.join(','));
      else params.delete('industries');
      if (merged.minRating > 0) params.set('minRating', String(merged.minRating));
      else params.delete('minRating');
      if (merged.sort !== 'popular') params.set('sort', merged.sort);
      else params.delete('sort');
      if (merged.page > 1) params.set('page', String(merged.page));
      else params.delete('page');

      startTransition(() => {
        router.replace(`/companies?${params.toString()}`, { scroll: false });
      });
    },
    [industries, minRating, sort, searchParams, router],
  );

  // Refetch on URL change
  useEffect(() => {
    const params = new URLSearchParams();
    if (industries.length) params.set('industries', industries.join(','));
    if (minRating > 0) params.set('minRating', String(minRating));
    if (sort !== 'popular') params.set('sort', sort);
    if (page > 1) params.set('page', String(page));
    params.set('limit', String(LIMIT));

    let cancelled = false;
    setLoading(true);
    fetch(`/api/companies/list?${params.toString()}`)
      .then((r) => r.json())
      .then((d: ListResponse) => {
        if (!cancelled) setResult(d);
      })
      .catch(() => {
        if (!cancelled) setResult({ data: [], meta: { total: 0, page: 1, lastPage: 1, limit: LIMIT } });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [industries, minRating, sort, page]);

  const hasFilters = industries.length > 0 || minRating > 0;
  const total = result.meta.total;
  const rangeStart = total === 0 ? 0 : (page - 1) * LIMIT + 1;
  const rangeEnd = Math.min(page * LIMIT, total);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
      {/* Left filter panel */}
      <CompanyFilterPanel
        facets={initialFacets}
        selectedIndustries={industries}
        minRating={minRating}
        onChangeIndustries={(next) => updateUrl({ industries: next })}
        onChangeMinRating={(next) => updateUrl({ minRating: next })}
        onClearAll={() => updateUrl({ industries: [], minRating: 0 })}
        className="lg:sticky lg:top-24 lg:self-start"
      />

      {/* Right main area */}
      <div className="min-w-0">
        {/* Active filters */}
        {hasFilters && (
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Active
            </span>
            {industries.map((ind) => (
              <FilterChip
                key={ind}
                label={ind}
                onRemove={() =>
                  updateUrl({ industries: industries.filter((i) => i !== ind) })
                }
              />
            ))}
            {minRating > 0 && (
              <FilterChip
                label={`評分 ≥ ${minRating}★`}
                onRemove={() => updateUrl({ minRating: 0 })}
              />
            )}
            <button
              type="button"
              onClick={() => updateUrl({ industries: [], minRating: 0 })}
              className="ml-1 text-xs font-bold text-muted-foreground hover:text-primary hover:underline"
            >
              清除全部
            </button>
          </div>
        )}

        <CompanySortBar
          sort={sort}
          view={view}
          onChangeSort={(v) => updateUrl({ sort: v })}
          onChangeView={setView}
          total={total}
          rangeStart={rangeStart}
          rangeEnd={rangeEnd}
          matchingFilters={hasFilters}
        />

        {loading || pending ? (
          <div className="flex h-64 items-center justify-center text-muted-foreground">
            <Loader2 className="size-6 animate-spin" />
          </div>
        ) : result.data.length === 0 ? (
          <EmptyState
            icon={<SearchX />}
            title="找不到符合條件的公司"
            description="試著放寬篩選條件或清除所有過濾器"
            action={
              <Button
                variant="outline"
                onClick={() => updateUrl({ industries: [], minRating: 0 })}
              >
                清除全部篩選
              </Button>
            }
          />
        ) : (
          <>
            <div
              className={cn(
                view === 'grid'
                  ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3'
                  : 'flex flex-col gap-3',
              )}
            >
              {result.data.map((c) => (
                <CompanyCard key={c.id} company={c} />
              ))}
            </div>

            {/* Pagination */}
            {result.meta.lastPage > 1 && (
              <div className="mt-8 flex items-center justify-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => updateUrl({ page: page - 1 })}
                >
                  上一頁
                </Button>
                <span className="px-3 text-sm text-muted-foreground">
                  {page} / {result.meta.lastPage}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= result.meta.lastPage}
                  onClick={() => updateUrl({ page: page + 1 })}
                >
                  下一頁
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
