'use client';

import { useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Plus, X } from 'lucide-react';
import type { RoleItem } from '@careerpilot/shared';
import { SectionHeader } from '@/components/blocks/SectionHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  COMPENSATION_LIMITS,
  guaranteedAnnual,
  totalAnnual,
  type CompensationInput,
} from '@/lib/compensation';
import { Difference, formatAmount } from './Difference';
import { OfferChart } from './OfferChart';
import { OfferBenchmark } from './OfferBenchmark';

type Field = keyof CompensationInput;

const FIELDS: Array<{ key: Field; label: string; unit: string }> = [
  { key: 'baseMonthly', label: '月底薪', unit: '元／月' },
  { key: 'guaranteedBonusMonths', label: '保障年終', unit: '個月' },
  { key: 'holidayBonusAnnual', label: '三節獎金', unit: '元／年' },
  { key: 'variableBonusAnnual', label: '變動獎金與分紅', unit: '元／年' },
  { key: 'stockAnnual', label: '股票', unit: '元／年' },
];

const OFFER_IDS = ['A', 'B', 'C'] as const;
type OfferId = (typeof OFFER_IDS)[number];

interface Offer {
  id: OfferId;
  name: string;
  values: Record<Field, string>;
}

export interface EvaluatedOffer {
  id: OfferId;
  name: string;
  baseMonthly: number;
  guaranteed: number;
  total: number;
}

const createOffer = (id: OfferId): Offer => ({
  id,
  name: '',
  values: {
    baseMonthly: '',
    guaranteedBonusMonths: '',
    holidayBonusAnnual: '',
    variableBonusAnnual: '',
    stockAnnual: '',
  },
});

/** 接受全形數字與千分位逗號；留白視為 0。格式或範圍不對時回傳 null。 */
function parseField(key: Field, text: string): number | null {
  const normalized = text.normalize('NFKC').replace(/[,\s]/g, '') || '0';
  const pattern = key === 'guaranteedBonusMonths' ? /^\d+(\.\d)?$/ : /^\d+$/;
  const { min, max } = COMPENSATION_LIMITS[key];
  const value = Number(normalized);
  return pattern.test(normalized) && value >= min && value <= max ? value : null;
}

const displayName = ({ id, name }: Offer) => name.trim() || `Offer ${id}`;

/** 任何一欄還沒填好就回傳 null，不用不完整的數字計算。 */
function evaluate(offer: Offer): EvaluatedOffer | null {
  const parsed = {} as CompensationInput;
  for (const { key } of FIELDS) {
    const value = parseField(key, offer.values[key]);
    if (value === null) return null;
    parsed[key] = value;
  }
  return {
    id: offer.id,
    name: displayName(offer),
    baseMonthly: parsed.baseMonthly,
    guaranteed: guaranteedAnnual(parsed),
    total: totalAnnual(parsed),
  };
}

export function OfferComparison({ roles }: { roles: RoleItem[] | null }) {
  const [offers, setOffers] = useState<Offer[]>([createOffer('A'), createOffer('B')]);
  const freeId = OFFER_IDS.find((id) => !offers.some((offer) => offer.id === id));
  const results = offers.map(evaluate);
  const addButton = useRef<HTMLButtonElement>(null);
  const cards = useRef<HTMLDivElement>(null);

  const update = (id: OfferId, change: (offer: Offer) => Offer) =>
    setOffers((current) => current.map((offer) => (offer.id === id ? change(offer) : offer)));

  // 按下的按鈕可能隨之消失，先更新畫面再移動焦點，鍵盤使用者才不會回到頁首
  const add = (id: OfferId) => {
    flushSync(() => setOffers((current) => [...current, createOffer(id)]));
    cards.current?.lastElementChild?.querySelector('input')?.focus();
  };
  const remove = (id: OfferId) => {
    flushSync(() => setOffers((current) => current.filter((offer) => offer.id !== id)));
    addButton.current?.focus();
  };

  return (
    <div className="space-y-14">
      <section>
        <SectionHeader
          title="填寫條件"
          description="至少填月底薪，其他沒有就留白。獎金與股票請填一整年的金額；還不確定的，先填保守的估計。"
          action={
            freeId && (
              <Button ref={addButton} type="button" variant="outline" size="sm" onClick={() => add(freeId)}>
                <Plus /> 再加一個 Offer
              </Button>
            )
          }
        />
        <div ref={cards} className="offer-grid grid gap-5">
          {offers.map((offer) => (
            <OfferFields
              key={offer.id}
              offer={offer}
              onChange={(change) => update(offer.id, change)}
              onRemove={offers.length > 1 ? () => remove(offer.id) : undefined}
            />
          ))}
        </div>
      </section>

      <section>
        <SectionHeader title="換算結果" />
        <OfferChart offers={results.filter((offer) => offer !== null)} />
        <ResultTable offers={offers} results={results} />
        <details className="mt-4 text-sm leading-relaxed">
          <summary className="w-fit cursor-pointer font-semibold text-primary">怎麼算的</summary>
          <div className="mt-2 max-w-2xl space-y-1 text-muted-foreground">
            <p>保障年薪 = 月底薪 ×（12 + 保障年終月數）</p>
            <p>總年薪 = 保障年薪 + 三節獎金 + 變動獎金與分紅 + 股票</p>
            <p>都是稅前金額，沒有扣除勞健保，也沒有計入工時、通勤、福利與升遷。變動獎金與股票是你自己填的估計，實際可能不同。</p>
          </div>
        </details>
      </section>

      <OfferBenchmark roles={roles} offers={results.filter((result) => result !== null)} />
    </div>
  );
}

interface OfferFieldsProps {
  offer: Offer;
  onChange: (change: (offer: Offer) => Offer) => void;
  onRemove?: () => void;
}

function OfferFields({ offer, onChange, onRemove }: OfferFieldsProps) {
  const id = useId();
  const result = evaluate(offer);
  return (
    <fieldset className="offer-card min-w-0 rounded-[var(--radius-lg)] border bg-card p-5">
      <legend className="sr-only">Offer {offer.id}</legend>
      <p className="offer-label" aria-hidden>Offer {offer.id}</p>
      <div className="flex items-end gap-2">
        <div className="min-w-0 flex-1 space-y-2">
          <Label htmlFor={`${id}-name`}>公司或職稱（選填）</Label>
          <Input
            id={`${id}-name`}
            value={offer.name}
            maxLength={20}
            autoComplete="off"
            onChange={(event) => {
              const name = event.target.value;
              onChange((current) => ({ ...current, name }));
            }}
          />
        </div>
        {onRemove && (
          <Button type="button" variant="ghost" size="icon" className="size-11" aria-label={`移除 Offer ${offer.id}`} onClick={onRemove}>
            <X />
          </Button>
        )}
      </div>
      <div className="mt-5 grid grid-cols-2 items-start gap-x-3 gap-y-4">
        {FIELDS.map(({ key, label, unit }) => (
          <CompensationField
            key={key}
            id={`${id}-${key}`}
            field={key}
            label={label}
            unit={unit}
            value={offer.values[key]}
            onChange={(value) =>
              onChange((current) => ({ ...current, values: { ...current.values, [key]: value } }))
            }
          />
        ))}
      </div>
      <p className="mt-5 flex flex-wrap justify-between gap-1 border-t pt-4 text-sm font-semibold text-muted-foreground">
        預估總年薪 <strong className="text-base tabular-nums text-primary">{result ? `${formatAmount(result.total)} 元` : '—'}</strong>
      </p>
    </fieldset>
  );
}

interface CompensationFieldProps {
  id: string;
  field: Field;
  label: string;
  unit: string;
  value: string;
  onChange: (value: string) => void;
}

function CompensationField({ id, field, label, unit, value, onChange }: CompensationFieldProps) {
  const [editing, setEditing] = useState(false);
  // 打字途中的 5、58、580 都還不在範圍內，離開欄位才提示
  const invalid = !editing && value.trim() !== '' && parseField(field, value) === null;
  const { min, max } = COMPENSATION_LIMITS[field];
  const isMonths = field === 'guaranteedBonusMonths';

  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="leading-snug">
        {label} <span className="text-xs font-normal text-muted-foreground">{unit}</span>
      </Label>
      <Input
        id={id}
        inputMode={isMonths ? 'decimal' : 'numeric'}
        autoComplete="off"
        placeholder={field === 'baseMonthly' ? undefined : '0'}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onFocus={() => setEditing(true)}
        onBlur={() => setEditing(false)}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? `${id}-error` : undefined}
        className="tabular-nums"
      />
      {isMonths && (
        <input type="range" min={min} max={max} step="0.1" aria-label="調整保障年終月數"
          className="block h-6 w-full cursor-pointer accent-primary"
          value={parseField(field, value) ?? min}
          onChange={(event) => onChange(event.target.value)} />
      )}
      {invalid && (
        <p id={`${id}-error`} className="text-xs font-medium text-destructive">
          請填 {min.toLocaleString('zh-TW')} 到 {max.toLocaleString('zh-TW')}
          {isMonths ? '，最多一位小數' : ' 的整數'}
        </p>
      )}
    </div>
  );
}

const ROWS: Array<{ label: string; get: (offer: EvaluatedOffer) => number; strong?: boolean }> = [
  { label: '保障年薪', get: (offer) => offer.guaranteed, strong: true },
  { label: '總年薪', get: (offer) => offer.total, strong: true },
  { label: '保障年薪 ÷ 12', get: (offer) => offer.guaranteed / 12 },
  { label: '總年薪 ÷ 12', get: (offer) => offer.total / 12 },
];

function ResultTable({ offers, results }: { offers: Offer[]; results: Array<EvaluatedOffer | null> }) {
  const complete = results.filter((result) => result !== null);
  const [baseline] = complete;
  if (!baseline) {
    return (
      <p className="rounded-[var(--radius-lg)] border border-dashed border-input bg-card px-6 py-10 text-center text-sm text-muted-foreground">
        填好月底薪後，這裡會顯示保障年薪與總年薪。
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-[var(--radius-lg)] border bg-card">
      <table className="w-full text-sm tabular-nums [&_td]:px-2 [&_td]:py-3 [&_td]:text-right [&_td]:align-top sm:[&_td]:px-4 [&_th]:px-2 [&_th]:py-3 [&_th]:align-top sm:[&_th]:px-4">
        <caption className="px-2 pt-3 text-left text-xs text-muted-foreground sm:px-4">單位：元，稅前</caption>
        <thead>
          <tr className="border-b">
            <td />
            {offers.map((offer) => (
              <th key={offer.id} scope="col" className="text-right font-semibold break-words">
                {displayName(offer)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map(({ label, get, strong }) => (
            <tr key={label} className="border-b">
              <th scope="row" className="text-left font-medium">
                {label}
              </th>
              {results.map((result, index) => (
                <td key={offers[index].id} className={strong ? 'font-bold' : undefined}>
                  {result ? formatAmount(get(result)) : <Incomplete />}
                </td>
              ))}
            </tr>
          ))}
          {complete.length > 1 &&
            ROWS.slice(0, 2).map(({ label, get }) => (
              <tr key={label} className="border-b last:border-0">
                <th scope="row" className="text-left font-medium">
                  {label}與「{baseline.name}」相差
                </th>
                {results.map((result, index) => (
                  <td key={offers[index].id}>
                    {!result ? (
                      <Incomplete />
                    ) : result === baseline ? (
                      <span className="text-muted-foreground">基準</span>
                    ) : (
                      <Difference value={get(result)} reference={get(baseline)} />
                    )}
                  </td>
                ))}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}

function Incomplete() {
  return (
    <span className="text-muted-foreground">
      <span aria-hidden>—</span>
      <span className="sr-only">尚未填好</span>
    </span>
  );
}
