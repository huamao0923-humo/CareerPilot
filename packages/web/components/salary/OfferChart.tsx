'use client';

import { useState } from 'react';
import { payDivisor } from '@/lib/compensation';
import { formatAmount } from './Difference';
import type { EvaluatedOffer } from './OfferComparison';

const units = { annual: '年薪', monthly: '月均', hourly: '時薪' };
type Unit = keyof typeof units;

export function OfferChart({ offers }: { offers: EvaluatedOffer[] }) {
  const [unit, setUnit] = useState<Unit>('annual');
  const [hours, setHours] = useState('40');
  const divisor = payDivisor(unit, Number(hours));
  if (!offers.length) return null;
  const highest = Math.max(...offers.map(({ total }) => total));

  return (
    <div className="offer-chart mb-6 rounded-2xl border bg-card p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-4 text-sm font-semibold text-heading">
          <span className="inline-flex items-center gap-2">
            <i className="size-3 rounded bg-primary" />
            保障薪資
          </span>
          <span className="inline-flex items-center gap-2">
            <i className="size-3 rounded bg-[#19b4bf]" />
            其他獎金與股票
          </span>
        </div>
        <div className="mode-switch w-full sm:w-60" role="group" aria-label="薪資換算單位">
          {(Object.keys(units) as Unit[]).map((key) => (
            <button type="button" key={key} aria-pressed={key === unit} onClick={() => setUnit(key)}>
              {units[key]}
            </button>
          ))}
        </div>
      </div>
      {unit === 'hourly' && (
        <label className="mt-4 flex flex-wrap items-center gap-2 text-sm">
          每週工時
          <input
            type="number"
            min="0.1"
            max="168"
            step="any"
            className="w-20 rounded-lg border px-2 py-2"
            value={hours}
            onChange={(event) => setHours(event.target.value)}
            aria-invalid={divisor === null}
          />
          <span className="text-muted-foreground">
            {divisor ? '各份工作以相同工時、每年 52 週估算' : '請輸入 0.1 至 168 小時'}
          </span>
        </label>
      )}
      {divisor !== null &&
        offers.map(({ name, id, guaranteed, total }, index) => {
          const delta = Math.round(total / divisor) - Math.round(offers[0].total / divisor);
          return (
            <div key={id} className="mt-5">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <span className="font-bold break-all text-heading">{name}</span>
                <strong className="text-lg tabular-nums text-primary">{formatAmount(total / divisor)} 元</strong>
              </div>
              <div className="my-2 flex h-4 overflow-hidden rounded-md bg-background" aria-hidden>
                <span
                  className="bg-linear-to-r from-[#1164eb] to-primary"
                  style={{ width: `${(100 * guaranteed) / highest}%` }}
                />
                <span className="bg-[#19b4bf]" style={{ width: `${(100 * (total - guaranteed)) / highest}%` }} />
              </div>
              <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm tabular-nums text-muted-foreground">
                <span>
                  保障 {formatAmount(guaranteed / divisor)} 元 · 其他 {formatAmount((total - guaranteed) / divisor)} 元
                </span>
                {index > 0 && (
                  <span className="font-semibold break-all text-heading">
                    與 {offers[0].name} 相比{' '}
                    {delta === 0 ? '相同' : `${delta > 0 ? '+' : '−'}${formatAmount(Math.abs(delta))} 元`}
                  </span>
                )}
              </div>
            </div>
          );
        })}
    </div>
  );
}
