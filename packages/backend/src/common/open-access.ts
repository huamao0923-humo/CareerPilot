import { taipeiToday } from './taipei-time';

/**
 * 全站免費閱讀的最後一天（OPEN_ACCESS_UNTIL，台灣日期 YYYY-MM-DD，含當天）。
 * 未設定時，面試全文依投稿解鎖。
 */
export function openAccessUntil(): Date | null {
  const day = process.env.OPEN_ACCESS_UNTIL?.trim();
  if (!day) return null;
  const end = new Date(`${day}T23:59:59+08:00`);
  // 「2027」「2027-06」也能解析，但會在錯的日子結束
  // 2027-02-31 這種日期會自動進位，換回來就對不上
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(day) ||
    Number.isNaN(end.getTime()) ||
    !end.toISOString().startsWith(day)
  ) {
    throw new Error('OPEN_ACCESS_UNTIL 格式需為 YYYY-MM-DD');
  }
  return day >= taipeiToday() ? end : null;
}
