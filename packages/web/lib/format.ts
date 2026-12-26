import type { Period, YearsBand } from '@careerpilot/shared';

/** 58000 → '58,000 元' */
export function formatMoney(amount: number): string {
  return `${Math.round(amount).toLocaleString('zh-TW')} 元`;
}

/** 年薪用萬元表示：1234567 → '123.5 萬元' */
export function formatWan(amount: number): string {
  return `${toWan(amount)} 萬元`;
}

function toWan(amount: number): string {
  return (amount / 10_000).toLocaleString('zh-TW', { maximumFractionDigits: 1 });
}

/** 上限不含：{1000000, 1100000} → '100–110 萬元'；最高級距 → '500 萬元以上' */
export function formatAnnualBand({ min, max }: { min: number; max: number | null }): string {
  return max === null ? `${formatWan(min)}以上` : `${toWan(min)}–${formatWan(max)}`;
}

/** 2.05 → '+2.05%' */
export function formatChangePct(pct: number): string {
  // 加 0 把 -0 變成 0，否則會顯示「-0%」
  return `${pct > 0 ? '+' : ''}${(pct + 0).toLocaleString('zh-TW', { maximumFractionDigits: 2 })}%`;
}

/** '2026-03' → '2026 年 3 月' */
export function formatMonth(month: string): string {
  const [year, m] = month.split('-');
  return `${year} 年 ${Number(m)} 月`;
}

/** 公開的面試期間：'2026-03' → '2026 年 3 月'；'2026-H1' → '2026 年上半年' */
export function formatPeriod(period: Period): string {
  const [year, half] = period.split('-H');
  return half ? `${year} 年${half === '1' ? '上' : '下'}半年` : formatMonth(period);
}

/** ISO 時間 → 台灣時區的 '2026/3/5' */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('zh-TW', { timeZone: 'Asia/Taipei' });
}

const YEARS_BAND_LABEL: Record<YearsBand, string> = {
  '0-1': '未滿 1 年',
  '1-3': '1–3 年',
  '3-5': '3–5 年',
  '5-10': '5–10 年',
  '10+': '10 年以上',
};

export function formatYearsBand(band: YearsBand): string {
  return YEARS_BAND_LABEL[band];
}

/** 伺服器截到 60 字的流程預覽；截斷時補上刪節號 */
export function formatPreview(preview: string): string {
  return [...preview].length < 60 ? preview : `${preview}…`;
}
