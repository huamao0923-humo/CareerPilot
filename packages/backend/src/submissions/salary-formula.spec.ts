import { annualAmounts } from './salary-formula';

const salary = (baseMonthly: number, guaranteedBonusMonths: number) => ({
  kind: 'CURRENT' as const,
  year: 2025,
  baseMonthly,
  guaranteedBonusMonths,
  holidayBonusAnnual: 6_000,
  variableBonusAnnual: 50_000,
  stockAnnual: 100_000,
  yearsExperience: 3,
});

describe('annualAmounts', () => {
  it.each([
    [50_000, 0, 600_000],
    [50_000, 2, 700_000],
    [41_234, 1.5, 556_659],
    [40_000, 1.1, 524_000],
    [10_001, 0.5, 125_013],
    [2_000_000, 24, 72_000_000],
  ])('月底薪 %d、保障 %d 個月 → 保障年薪 %d', (base, months, guaranteed) => {
    expect(annualAmounts(salary(base, months))).toEqual({
      guaranteedAnnual: guaranteed,
      totalAnnual: guaranteed + 156_000,
    });
  });
});
