const DEFAULT_LIMIT = 20;

/** 提問的收件上限（QA_DAILY_QUESTIONS）；0 為關閉提問 */
export function dailyQuestionLimit(): number {
  const value = process.env.QA_DAILY_QUESTIONS?.trim();
  if (!value) return DEFAULT_LIMIT;
  if (!/^\d{1,6}$/.test(value)) {
    throw new Error('QA_DAILY_QUESTIONS 需為 0 以上的整數');
  }
  return Number(value);
}
