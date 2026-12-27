import type { SalaryRow } from './parsers';

/**
 * 有申報、但證交所與櫃買中心開放資料檔漏列的公司。
 * 取自公開資訊觀測站「非擔任主管職務之全時員工薪資資訊」114 年度彙總表（2026-12-26 查詢），
 * 每年更新時保留舊年度、加上新年度漏列的公司：每次匯入都以這份清單整批取代。開放資料檔補上後，以開放資料檔為準。
 */
export const MOPS_SALARIES: SalaryRow[] = [
  {
    stockCode: '1232',
    year: 2025,
    averageAnnual: 1_681_000,
    medianAnnual: 1_455_000,
    medianChangePct: 2.32,
  },
  {
    stockCode: '1903',
    year: 2025,
    averageAnnual: 646_000,
    medianAnnual: 586_000,
    medianChangePct: 1.74,
  },
  {
    stockCode: '2397',
    year: 2025,
    averageAnnual: 935_000,
    medianAnnual: 735_000,
    medianChangePct: 7.61,
  },
  {
    stockCode: '3296',
    year: 2025,
    averageAnnual: 731_000,
    medianAnnual: 628_000,
    medianChangePct: 5.37,
  },
  {
    stockCode: '3570',
    year: 2025,
    averageAnnual: 1_103_000,
    medianAnnual: 877_000,
    medianChangePct: -0.11,
  },
  {
    stockCode: '3588',
    year: 2025,
    averageAnnual: 1_545_000,
    medianAnnual: 1_513_000,
    medianChangePct: 0.67,
  },
  {
    stockCode: '5403',
    year: 2025,
    averageAnnual: 1_556_000,
    medianAnnual: 1_215_000,
    medianChangePct: 2.36,
  },
  {
    stockCode: '6416',
    year: 2025,
    averageAnnual: 770_000,
    medianAnnual: 661_000,
    medianChangePct: 3.28,
  },
  {
    stockCode: '9926',
    year: 2025,
    averageAnnual: 1_407_000,
    medianAnnual: 1_357_000,
    medianChangePct: 6.1,
  },
];
