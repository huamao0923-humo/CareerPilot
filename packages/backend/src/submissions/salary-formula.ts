import type { CreateSubmission } from '@careerpilot/shared';

type SalaryInput = NonNullable<CreateSubmission['salary']>;

/** 公式見 docs/SPEC.md「薪資公式」，須與 web 的 lib/compensation.ts 一致。 */
export function annualAmounts(input: SalaryInput): {
  guaranteedAnnual: number;
  totalAnnual: number;
} {
  // 月數可有一位小數；先換成整數再乘，避免 12 + 0.1 之類的浮點誤差
  const tenthsOfMonths = Math.round((12 + input.guaranteedBonusMonths) * 10);
  const guaranteedAnnual = Math.round(
    (input.baseMonthly * tenthsOfMonths) / 10,
  );
  return {
    guaranteedAnnual,
    totalAnnual:
      guaranteedAnnual +
      input.holidayBonusAnnual +
      input.variableBonusAnnual +
      input.stockAnnual,
  };
}
