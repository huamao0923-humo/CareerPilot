export const SalaryUnit = {
  MONTHLY: 'MONTHLY',
  ANNUAL: 'ANNUAL',
  MONTH_COUNT: 'MONTH_COUNT',
  TWD_AMOUNT: 'TWD_AMOUNT',
} as const;
export type SalaryUnit = typeof SalaryUnit[keyof typeof SalaryUnit];
