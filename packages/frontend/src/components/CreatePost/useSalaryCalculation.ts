import { useFormContext, useWatch } from 'react-hook-form';
import type { CreatePostFormValues } from './types';

export interface SalaryCalculation {
  totalAnnualSalary: number;
  avgMonthlySalary: number;
}

/**
 * 即時計算總年薪與預估月薪。watch 指定欄位，避免整張表單 re-render。
 */
export function useSalaryCalculation(): SalaryCalculation {
  const { control } = useFormContext<CreatePostFormValues>();
  const [salary, salaryUnit, bonusAmount, yearEndBonusAmount, annualIncludesAll, bonusType, yearEndType] =
    useWatch({
      control,
      name: [
        'salary',
        'salaryUnit',
        'bonusAmount',
        'yearEndBonusAmount',
        'annualIncludesAll',
        'bonusType',
        'yearEndType',
      ],
    });

  const baseSalary = Number(salary) || 0;
  const bonusVal = Number(bonusAmount) || 0;
  const yearEndVal = Number(yearEndBonusAmount) || 0;

  let totalAnnual = 0;
  if (salaryUnit === 'ANNUAL') {
    totalAnnual = annualIncludesAll ? baseSalary : baseSalary + bonusVal + yearEndVal;
  } else if (salaryUnit === 'MONTHLY') {
    const bonusTotal = bonusType === 'MONTH_COUNT' ? baseSalary * bonusVal : bonusVal;
    const yearEndTotal = yearEndType === 'MONTH_COUNT' ? baseSalary * yearEndVal : yearEndVal;
    totalAnnual = baseSalary * 12 + bonusTotal + yearEndTotal;
  } else {
    // HOUR：8 hours × 22 days × 12 months
    totalAnnual = baseSalary * 8 * 22 * 12;
  }

  return {
    totalAnnualSalary: totalAnnual,
    avgMonthlySalary: totalAnnual > 0 ? Math.round(totalAnnual / 12) : 0,
  };
}
