'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { Filter, Globe2, Cpu, Wallet, Network, ShoppingBag, Pill, HardHat, Ship, UtensilsCrossed } from 'lucide-react';
import { INDUSTRIES, FEATURED_INDUSTRIES } from '@/constants/industries';
import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';

const FEATURED_ICONS: Record<string, LucideIcon> = {
  '半導體業': Cpu,
  '金融保險': Wallet,
  '資訊服務業': Network,
  '貿易百貨': ShoppingBag,
  '生技醫療': Pill,
  '建材營造': HardHat,
  '航運業': Ship,
  '觀光餐旅': UtensilsCrossed,
};

export default function IndustryFilter() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const current = searchParams.get('industry') || '';

  const handleChange = (industry: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (industry) params.set('industry', industry);
    else params.delete('industry');
    router.push(`${pathname}${params.toString() ? '?' + params.toString() : ''}`);
  };

  return (
    <section className="mb-8 rounded-[var(--radius-lg)] border border-border/60 bg-card p-5 md:p-6">
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-[var(--radius)] bg-primary/10 text-primary">
            <Filter className="size-5" />
          </div>
          <div>
            <h2 className="font-bold text-foreground">精確篩選產業</h2>
            <p className="text-xs text-muted-foreground">快速鎖定你感興趣的職涯領域</p>
          </div>
        </div>
        <select
          value={current}
          onChange={(e) => handleChange(e.target.value)}
          className="h-10 rounded-[var(--radius)] border border-border bg-card px-4 text-sm font-medium text-foreground outline-none transition-colors focus:border-primary"
        >
          <option value="">全部產業</option>
          {INDUSTRIES.map((i) => (
            <option key={i.value} value={i.value}>
              {i.shortLabel}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap gap-2 pt-1">
        <button
          type="button"
          onClick={() => handleChange('')}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-bold transition-all',
            current === ''
              ? 'border-primary bg-primary text-primary-foreground shadow-glow-primary'
              : 'border-border bg-card text-foreground/70 hover:border-primary/40 hover:text-foreground'
          )}
        >
          <Globe2 className="size-3.5" /> 全部
        </button>
        {FEATURED_INDUSTRIES.map((i) => {
          const Icon = FEATURED_ICONS[i.value] ?? Globe2;
          const active = current === i.value;
          return (
            <button
              key={i.value}
              type="button"
              onClick={() => handleChange(i.value)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-bold transition-all',
                active
                  ? 'border-primary bg-primary text-primary-foreground shadow-glow-primary'
                  : 'border-border bg-card text-foreground/70 hover:border-primary/40 hover:text-foreground'
              )}
            >
              <Icon className="size-3.5" /> {i.value}
            </button>
          );
        })}
      </div>
    </section>
  );
}
