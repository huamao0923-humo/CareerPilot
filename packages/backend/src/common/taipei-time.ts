/** 台灣目前的月份 YYYY-MM；台灣沒有日光節約時間，固定為 UTC+8 */
export function currentTaipeiMonth(): string {
  return new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString().slice(0, 7);
}

/** YYYY-MM 或 YYYY-MM-DD 往前推幾年；只供比大小，2 月 29 日不需要調整 */
export function yearsBefore(day: string, years: number): string {
  return `${Number(day.slice(0, 4)) - years}${day.slice(4)}`;
}

/** 台灣今天的日期 YYYY-MM-DD */
export function taipeiToday(): string {
  return taipeiDaysAgo(0);
}

/** 台灣幾天前的日期 YYYY-MM-DD */
export function taipeiDaysAgo(days: number): string {
  return new Date(Date.now() + (8 - days * 24) * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
}
