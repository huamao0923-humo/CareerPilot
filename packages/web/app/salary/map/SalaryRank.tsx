'use client';

import { useState } from 'react';
import { Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { DECILES, decileGroup, describeDecile } from '@/lib/deciles';
import { formatChangePct, formatWan } from '@/lib/format';
import { cn } from '@/lib/utils';
import { AGE_GROUPS, LATEST_WAGES, NATIONAL, WAGE_YEAR, type AgeGroup } from '@/lib/wages';

const MAX_WAN = 10_000;

/** 年薪落點：對照全國十分位與縣市、年齡的中位數。輸入值不離開瀏覽器，分享文字也不含金額。 */
export function SalaryRank({ cities, defaultCity = '' }: { cities: string[]; defaultCity?: string }) {
  const [amount, setAmount] = useState('');
  const [age, setAge] = useState<AgeGroup>('all');
  const [city, setCity] = useState(defaultCity);
  const [mapCity, setMapCity] = useState(defaultCity);
  // 在地圖上換縣市時跟著換，已經輸入的年薪與年齡保留
  if (mapCity !== defaultCity) {
    setMapCity(defaultCity);
    setCity(defaultCity);
  }

  const wan = Number(amount);
  const annual = amount !== '' && wan > 0 && wan <= MAX_WAN ? wan * 10_000 : null;
  const group = annual === null ? null : decileGroup(annual);
  const ageLabel = AGE_GROUPS.find(({ key }) => key === age)!.label;

  const references = [
    { label: '全國', median: LATEST_WAGES[NATIONAL].all },
    ...(age !== 'all' ? [{ label: `全國・${ageLabel}`, median: LATEST_WAGES[NATIONAL][age] }] : []),
    ...(city ? [{ label: city, median: LATEST_WAGES[city].all }] : []),
    ...(city && age !== 'all' ? [{ label: `${city}・${ageLabel}`, median: LATEST_WAGES[city][age] }] : []),
  ];

  const share = async (text: string) => {
    const url = `${window.location.origin}/salary/map#rank`;
    try {
      if (navigator.share) await navigator.share({ text, url });
      else {
        await navigator.clipboard.writeText(`${text}\n${url}`);
        toast.success('已複製，可以貼給朋友');
      }
    } catch (error) {
      // 使用者自己關掉分享選單不算錯誤
      if ((error as Error).name !== 'AbortError') toast.error('無法分享，請直接複製網址');
    }
  };

  return (
    <div className="grid gap-6 rounded-[var(--radius-lg)] border bg-card p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-10">
      <div className="grid content-start gap-4 sm:grid-cols-3 lg:grid-cols-1">
        <div className="space-y-2">
          <Label htmlFor="rank-amount">年薪（萬元，含獎金）</Label>
          <Input
            id="rank-amount"
            type="number"
            inputMode="decimal"
            min={1}
            max={MAX_WAN}
            step="any"
            placeholder="例如 65"
            autoComplete="off"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="rank-age">年齡</Label>
          <Select id="rank-age" value={age} onChange={(event) => setAge(event.target.value as AgeGroup)}>
            {AGE_GROUPS.map(({ key, label }) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="rank-city">工作縣市</Label>
          <Select id="rank-city" value={city} onChange={(event) => setCity(event.target.value)}>
            <option value="">不指定</option>
            {cities.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="min-w-0">
        <div role="status">
          <p className="text-sm text-muted-foreground">
            {amount !== '' && annual === null ? `請輸入 1 到 ${MAX_WAN.toLocaleString('zh-TW')} 之間的數字` : '你的年薪'}
          </p>
          <p className="mt-1 text-2xl font-extrabold text-balance text-heading md:text-3xl">
            {group === null ? '輸入年薪就能看到落點' : describeDecile(group)}
          </p>
        </div>

        <ol aria-hidden className="mt-6 grid grid-cols-10 gap-0.5">
          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
            <li key={n}>
              <span
                className={cn(
                  'block h-9 transition-colors',
                  n === 1 && 'rounded-l-[var(--radius-sm)]',
                  n === 10 && 'rounded-r-[var(--radius-sm)]',
                  n === group ? 'bg-[var(--map-4)]' : 'bg-muted'
                )}
              />
              {/* 分界點標在格子右緣 */}
              <span className={cn('mt-1.5 block translate-x-1/2 text-center text-[11px] tabular-nums text-muted-foreground', n % 2 === 0 && 'max-sm:invisible')}>
                {n < 10 && DECILES[n - 1] / 10_000}
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-1 text-xs text-muted-foreground">
          每一格是 10% 的員工，由低到高；格子之間的數字是分界點（萬元）。
        </p>

        <table className="mt-6 w-full text-sm">
          <caption className="sr-only">你的年薪與中位數比較</caption>
          <thead>
            <tr className="border-b text-xs text-muted-foreground [&>th]:py-2 [&>th]:font-semibold">
              <th scope="col" className="text-left">對照</th>
              <th scope="col" className="text-right">年薪中位數</th>
              <th scope="col" className="text-right">你的年薪</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {references.map(({ label, median }) => (
              <tr key={label} className="border-b last:border-0 [&>*]:py-2.5">
                <th scope="row" className="text-left font-semibold">{label}</th>
                <td className="text-right">{formatWan(median)}</td>
                <td className="text-right font-semibold">
                  {annual === null ? '—' : formatChangePct(Math.round((annual / median - 1) * 100))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            主計總處 {WAGE_YEAR} 年資料，本國籍全時員工，不分職稱與年資。
          </p>
          <Button
            variant="outline"
            disabled={group === null}
            onClick={() => share(`我的年薪${describeDecile(group!)}，你的呢？`)}
          >
            <Share2 /> 分享落點（不含金額）
          </Button>
        </div>
      </div>
    </div>
  );
}
