// src/types/salary.enum.ts

// 1. 定義常數物件 (這會變成單純的 JavaScript 物件)
export const SalaryUnit = {
  MONTHLY: 'MONTHLY',
  ANNUAL: 'ANNUAL',
  MONTH_COUNT: 'MONTH_COUNT',
  TWD_AMOUNT: 'TWD_AMOUNT',
} as const;

// 2. 匯出同名型別 (這在編譯後會被刪除，符合 erasableSyntaxOnly 規則)
export type SalaryUnit = typeof SalaryUnit[keyof typeof SalaryUnit];