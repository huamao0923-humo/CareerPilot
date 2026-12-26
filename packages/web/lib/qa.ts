import type { QaKind, ReportTarget, YearsBand } from '@careerpilot/shared';

export const QA_KIND_LABEL: Record<QaKind, string> = { QUESTION: '提問', ANSWER: '回答' };

export const REPORT_TARGET_LABEL: Record<ReportTarget, string> = {
  INTERVIEW: '面試心得',
  SALARY: '薪資',
  QUESTION: '網友提問',
  ANSWER: '網友回答',
};

/** 由短到長，供選單使用 */
export const YEARS_BANDS: YearsBand[] = ['0-1', '1-3', '3-5', '5-10', '10+'];

export const QA_LENGTH: Record<QaKind, { min: number; max: number }> = {
  QUESTION: { min: 5, max: 100 },
  ANSWER: { min: 10, max: 300 },
};

/** 去掉首尾空白後的字數；一個表情符號算一個字，與後端一致。 */
export function qaLength(body: string): number {
  return [...body.trim()].length;
}

/** 送出前的檢查；沒有問題時為 null。公司名稱、人名與考題原文由審核員把關。 */
export function qaBodyError(kind: QaKind, body: string): string | null {
  const { min, max } = QA_LENGTH[kind];
  const length = qaLength(body);
  if (length === 0) return '請填寫內容';
  if (length < min) return `至少 ${min} 個字，目前 ${length} 個字`;
  if (length > max) return `最多 ${max} 個字，目前 ${length} 個字`;
  if (/https?:\/\/|www\./i.test(body)) return '內容不能有網址';
  return null;
}
