import type { CreateSubmission } from '@careerpilot/shared';

/** 公式見 docs/SPEC.md「薪資公式」，須與後端一致。年終用月數，其餘獎金與股票為年度金額（元）。 */
export type CompensationInput = Pick<
  NonNullable<CreateSubmission['salary']>,
  | 'baseMonthly'
  | 'guaranteedBonusMonths'
  | 'holidayBonusAnnual'
  | 'variableBonusAnnual'
  | 'stockAnnual'
>;

/** 保障年薪 = 月底薪 × (12 + 保障年終月數) */
export function guaranteedAnnual({
  baseMonthly,
  guaranteedBonusMonths,
}: Pick<CompensationInput, 'baseMonthly' | 'guaranteedBonusMonths'>): number {
  // 月數可有一位小數；先換成整數再乘，避免 12 + 0.1 之類的浮點誤差
  return Math.round((baseMonthly * Math.round((12 + guaranteedBonusMonths) * 10)) / 10);
}

/** 總年薪 = 保障年薪 + 三節獎金 + 變動獎金與分紅 + 股票 */
export function totalAnnual(input: CompensationInput): number {
  return (
    guaranteedAnnual(input) +
    input.holidayBonusAnnual +
    input.variableBonusAnnual +
    input.stockAnnual
  );
}

/** docs/SPEC.md 的合理範圍。保障月數可有一位小數，其他欄位為整數。 */
export const COMPENSATION_LIMITS: Record<keyof CompensationInput, { min: number; max: number }> = {
  baseMonthly: { min: 10_000, max: 2_000_000 },
  guaranteedBonusMonths: { min: 0, max: 24 },
  holidayBonusAnnual: { min: 0, max: 50_000_000 },
  variableBonusAnnual: { min: 0, max: 50_000_000 },
  stockAnnual: { min: 0, max: 50_000_000 },
};

/** 年薪總額換算成每期的除數。工時相同才可直接沿用年薪圖表比例。 */
export function payDivisor(unit: 'annual' | 'monthly' | 'hourly', weeklyHours: number): number | null {
  if (unit === 'annual') return 1;
  if (unit === 'monthly') return 12;
  return weeklyHours >= 0.1 && weeklyHours <= 168 ? 52 * weeklyHours : null;
}
