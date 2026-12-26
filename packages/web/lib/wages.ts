import cityWages from './maps/city-wages.json';

/**
 * 主計總處「工業及服務業全年總薪資統計結果」，本國籍全時受僱員工。
 * 每年 11 月底公布，更新時改 city-wages.json（表 6）與 deciles.ts（新聞稿附表 2）。
 */
export const WAGE_YEAR = 2025;

export const AGE_GROUPS = [
  { key: 'all', label: '全部年齡' },
  { key: 'under25', label: '未滿 25 歲' },
  { key: '25-29', label: '25–29 歲' },
  { key: '30-39', label: '30–39 歲' },
  { key: '40-49', label: '40–49 歲' },
  { key: '50-64', label: '50–64 歲' },
  { key: '65plus', label: '65 歲以上' },
] as const;

export type AgeGroup = (typeof AGE_GROUPS)[number]['key'];
/** 全年總薪資中位數（元） */
export type WagesByAge = Record<AgeGroup, number>;

const YEARS: Record<string, Record<string, WagesByAge>> = cityWages;

export const NATIONAL = '全國';
/** 縣市 → 各年齡中位數；含「全國」，不含金門縣與連江縣（主計總處沒有提供） */
export const LATEST_WAGES = YEARS[WAGE_YEAR];

/** 歷年中位數，由舊到新 */
export function wageTrend(place: string): Array<{ year: number; median: number }> {
  return Object.entries(YEARS)
    .map(([year, places]) => ({ year: Number(year), median: places[place].all }))
    .sort((a, b) => a.year - b.year);
}
