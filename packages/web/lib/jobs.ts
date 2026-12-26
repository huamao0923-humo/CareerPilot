import type { JobItem, JobSalaryType } from '@careerpilot/shared';

/** 各計薪方式的合理範圍；雇主常把月薪填進時薪欄，超出範圍就不顯示數字 */
const UNITS: Partial<Record<JobSalaryType, { label: string; min: number; max: number }>> = {
  MONTHLY: { label: '月薪', min: 5_000, max: 1_000_000 },
  HOURLY: { label: '時薪', min: 150, max: 3_000 },
  DAILY: { label: '日薪', min: 800, max: 20_000 },
};

type JobSalary = Pick<JobItem, 'salaryType' | 'salaryMin' | 'salaryMax'>;

export function formatJobSalary({ salaryType, salaryMin, salaryMax }: JobSalary): string {
  if (salaryType === 'OVER_40K') return '月薪 40,000 元以上';
  if (salaryType === 'PIECE') return '論件計酬';
  const unit = UNITS[salaryType];
  const isSane = (amount: number | null) => !!unit && amount !== null && amount >= unit.min && amount <= unit.max;
  if (!unit || !isSane(salaryMin) || (salaryMax !== null && !isSane(salaryMax))) return '薪資請看原始頁面';
  const from = salaryMin!.toLocaleString('zh-TW');
  if (salaryMax === null) return `${unit.label} ${from} 元以上`;
  if (salaryMax === salaryMin) return `${unit.label} ${from} 元`;
  return `${unit.label} ${from}–${salaryMax.toLocaleString('zh-TW')} 元`;
}
