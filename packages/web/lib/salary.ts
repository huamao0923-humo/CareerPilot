export function formatK(val: number): string {
  if (!val || isNaN(val) || val <= 0) return '-';
  return (val / 1000).toFixed(0) + 'k';
}

export interface SalaryDisplay {
  main: string;
  sub: string;
  label: string;
}

export function formatSalary(
  rawSalary: number,
  salaryUnit: string,
  bonusAmount = 0,
  yearEndBonusAmount = 0,
): SalaryDisplay {
  const bonus = Number(bonusAmount) || 0;
  const yearEnd = Number(yearEndBonusAmount) || 0;

  if (salaryUnit === 'ANNUAL') {
    const estMonthly = Math.round(rawSalary / 14);
    return {
      label: '年薪 (Total)',
      main: `$${(rawSalary / 10000).toFixed(1)} 萬`,
      sub: `≈ 月薪 ${estMonthly.toLocaleString()}`,
    };
  }
  if (salaryUnit === 'MONTHLY') {
    const totalMonths = 12 + (bonus + yearEnd > 0 ? bonus + yearEnd : 1);
    const estAnnual = Math.round((rawSalary * totalMonths) / 10000);
    return {
      label: '月薪 (Base)',
      main: `$${rawSalary.toLocaleString()}`,
      sub: `≈ 年薪 ${estAnnual} 萬`,
    };
  }
  return {
    label: '時薪',
    main: `$${rawSalary.toLocaleString()}`,
    sub: `≈ 月薪 ${(rawSalary * 8 * 22).toLocaleString()}`,
  };
}

export function truncateContent(text: string | undefined, limit: number): string {
  if (!text) return '';
  const clean = text.replace(/<[^>]+>/g, '').trim();
  if (!clean) return '';
  return clean.length > limit ? clean.substring(0, limit) + '...' : clean;
}
