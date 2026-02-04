// src/posts/salary.enum.ts
export enum SalaryUnit {
  MONTHLY = 'MONTHLY',     // 基本薪資單位：月薪
  ANNUAL = 'ANNUAL',       // 基本薪資單位：年薪
  
  // ✨ 新增：用於獎金/年終的單位
  MONTH_COUNT = 'MONTH_COUNT', // 獎金/年終單位：月數 (例如 1.5 個月)
  TWD_AMOUNT = 'TWD_AMOUNT',   // 獎金/年終單位：新台幣金額 (例如 30000 元)
}