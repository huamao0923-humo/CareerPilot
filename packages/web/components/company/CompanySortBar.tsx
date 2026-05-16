'use client';

import { LayoutGrid, List } from 'lucide-react';
import { cn } from '@/lib/utils';

export type SortValue = 'popular' | 'rating' | 'salary' | 'newest';
export type ViewMode = 'grid' | 'list';

const SORT_OPTIONS: { value: SortValue; label: string }[] = [
  { value: 'popular', label: '熱門程度' },
  { value: 'rating', label: '評分高至低' },
  { value: 'salary', label: '薪資高至低' },
  { value: 'newest', label: '最新加入' },
];

interface Props {
  sort: SortValue;
  view: ViewMode;
  onChangeSort: (v: SortValue) => void;
  onChangeView: (v: ViewMode) => void;
  total: number;
  rangeStart: number;
  rangeEnd: number;
  matchingFilters: boolean;
}

export default function CompanySortBar({
  sort,
  view,
  onChangeSort,
  onChangeView,
  total,
  rangeStart,
  rangeEnd,
  matchingFilters,
}: Props) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      {/* Left: count */}
      <div>
        <div className="text-lg font-extrabold text-foreground">
          找到 <span className="text-primary">{total.toLocaleString()}</span> 家公司
        </div>
        <div className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
          SHOWING {rangeStart.toLocaleString()}-{rangeEnd.toLocaleString()}
          {matchingFilters && ' · MATCHING YOUR FILTERS'}
        </div>
      </div>

      {/* Right: sort + view toggle */}
      <div className="flex items-center gap-2">
        <label className="flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Sort
          </span>
          <select
            value={sort}
            onChange={(e) => onChangeSort(e.target.value as SortValue)}
            className="bg-transparent text-sm font-bold text-foreground outline-none"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>

        <div className="inline-flex overflow-hidden rounded-md border border-border bg-card">
          <ViewToggle
            active={view === 'grid'}
            onClick={() => onChangeView('grid')}
            label="格子檢視"
          >
            <LayoutGrid className="size-3.5" />
          </ViewToggle>
          <ViewToggle
            active={view === 'list'}
            onClick={() => onChangeView('list')}
            label="列表檢視"
          >
            <List className="size-3.5" />
          </ViewToggle>
        </div>
      </div>
    </div>
  );
}

function ViewToggle({
  active,
  onClick,
  label,
  children,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'flex items-center justify-center p-2 transition-colors',
        active
          ? 'bg-primary text-primary-foreground'
          : 'text-muted-foreground hover:bg-muted',
      )}
    >
      {children}
    </button>
  );
}
