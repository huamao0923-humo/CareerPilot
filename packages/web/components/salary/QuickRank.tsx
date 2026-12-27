'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { decileGroup, describeDecile } from '@/lib/deciles';
import { cn } from '@/lib/utils';

const MAX_WAN = 10_000;

/** 首頁的年薪落點，只在瀏覽器計算；依年齡與縣市細看在 /salary/map#rank */
export function QuickRank() {
  const [amount, setAmount] = useState('');
  const wan = Number(amount);
  const valid = wan > 0 && wan <= MAX_WAN;
  const group = valid ? decileGroup(wan * 10_000) : null;
  return (
    <div>
      <Label htmlFor="quick-rank">你的年薪（萬元，含獎金）</Label>
      <Input
        id="quick-rank"
        type="number"
        inputMode="decimal"
        min={1}
        max={MAX_WAN}
        step="any"
        placeholder="例如 65"
        autoComplete="off"
        value={amount}
        onChange={(event) => setAmount(event.target.value)}
        className="mt-2 h-12 text-lg"
      />
      <div aria-hidden className="mt-4 grid grid-cols-10 gap-0.5 overflow-hidden rounded-[var(--radius-sm)]">
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className={cn('h-8 transition-colors', i + 1 === group ? 'bg-[var(--map-4)]' : 'bg-muted')} />
        ))}
      </div>
      <p role="status" className="mt-3 min-h-7 font-bold text-balance text-heading">
        {group !== null
          ? describeDecile(group)
          : amount === ''
            ? '輸入後馬上看到落點，金額不會上傳'
            : `請輸入 1 到 ${MAX_WAN.toLocaleString('zh-TW')} 之間的數字`}
      </p>
    </div>
  );
}
