'use client';

import { useMemo } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface IndustryFacet {
  industry: string;
  count: number;
}

interface Props {
  facets: IndustryFacet[];
  selectedIndustries: string[];
  minRating: number;
  onChangeIndustries: (next: string[]) => void;
  onChangeMinRating: (next: number) => void;
  onClearAll: () => void;
  className?: string;
}

const RATING_OPTIONS = [
  { value: 0, label: '不限' },
  { value: 3.0, label: '3.0★ 以上' },
  { value: 3.5, label: '3.5★ 以上' },
  { value: 4.0, label: '4.0★ 以上' },
  { value: 4.5, label: '4.5★ 以上' },
];

export default function CompanyFilterPanel({
  facets,
  selectedIndustries,
  minRating,
  onChangeIndustries,
  onChangeMinRating,
  onClearAll,
  className,
}: Props) {
  const activeCount = useMemo(
    () => selectedIndustries.length + (minRating > 0 ? 1 : 0),
    [selectedIndustries.length, minRating],
  );

  const toggleIndustry = (name: string) => {
    if (selectedIndustries.includes(name)) {
      onChangeIndustries(selectedIndustries.filter((i) => i !== name));
    } else {
      onChangeIndustries([...selectedIndustries, name]);
    }
  };

  return (
    <aside
      className={cn(
        'rounded-(--radius-md) border border-border/60 bg-card p-5',
        className,
      )}
    >
      {/* Header */}
      <div className="mb-5 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm font-bold text-foreground">
            <SlidersHorizontal className="size-4 text-primary" />
            篩選條件
          </div>
          <div className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            FILTERS {activeCount > 0 && `· ${activeCount} ACTIVE`}
          </div>
        </div>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="text-xs font-bold text-primary hover:underline"
          >
            清除全部
          </button>
        )}
      </div>

      {/* Industries */}
      <Section
        title="產業別"
        eyebrow="INDUSTRY"
        rightSlot={
          <span className="text-xs text-muted-foreground">
            {selectedIndustries.length}/{facets.length}
          </span>
        }
      >
        <ul className="space-y-1.5">
          {facets.map(({ industry, count }) => {
            const checked = selectedIndustries.includes(industry);
            return (
              <li key={industry}>
                <label
                  className={cn(
                    'flex cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-sm transition-colors',
                    checked ? 'bg-primary/10 text-primary' : 'hover:bg-muted',
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      className="size-3.5 rounded border-border accent-primary"
                      checked={checked}
                      onChange={() => toggleIndustry(industry)}
                    />
                    <span className="truncate">{industry}</span>
                  </span>
                  <span className="text-xs tabular-nums text-muted-foreground">
                    {count.toLocaleString()}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </Section>

      {/* Rating */}
      <Section title="評分" eyebrow="RATING">
        <div className="space-y-1.5">
          {RATING_OPTIONS.map(({ value, label }) => (
            <label
              key={value}
              className={cn(
                'flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-sm transition-colors',
                minRating === value ? 'bg-primary/10 text-primary' : 'hover:bg-muted',
              )}
            >
              <input
                type="radio"
                name="rating"
                className="size-3.5 accent-primary"
                checked={minRating === value}
                onChange={() => onChangeMinRating(value)}
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </Section>

      {/* Coming soon hint */}
      <div className="mt-6 rounded-md border border-dashed border-border bg-muted/40 p-3 text-[11px] leading-relaxed text-muted-foreground">
        <div className="mb-1 font-bold text-foreground">即將推出</div>
        工作型態、規模、地區篩選將於資料層補齊後上線。
      </div>
    </aside>
  );
}

function Section({
  title,
  eyebrow,
  rightSlot,
  children,
}: {
  title: string;
  eyebrow: string;
  rightSlot?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-6 last:mb-0">
      <header className="mb-2.5 flex items-center justify-between">
        <div>
          <div className="text-sm font-bold text-foreground">{title}</div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            {eyebrow}
          </div>
        </div>
        {rightSlot}
      </header>
      {children}
    </section>
  );
}

export function FilterChip({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">
      {label}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`移除 ${label}`}
        className="ml-0.5 rounded-full hover:bg-primary/20"
      >
        <X className="size-3" />
      </button>
    </span>
  );
}
