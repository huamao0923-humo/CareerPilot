import axios from 'axios';

/**
 * 將 axios / 一般錯誤統一轉成可顯示的中文訊息。
 * - 無 response（網路斷線/timeout）：顯示「網路連線失敗」
 * - 後端回傳陣列訊息（class-validator）：用 \n 串起
 * - 其餘 fallback 由呼叫端決定
 */
export function getApiErrorMessage(err: unknown, fallback = '發生未預期的錯誤，請稍後再試'): string {
  if (axios.isAxiosError(err)) {
    if (!err.response) {
      return '網路連線失敗，請檢查網路後重試';
    }
    const data: any = err.response.data;
    const msg = data?.message;
    if (Array.isArray(msg)) return msg.join('\n');
    if (typeof msg === 'string') return msg;
  }
  if (err instanceof Error) return err.message || fallback;
  return fallback;
}

/** 是否為 401 Unauthorized */
export function isUnauthorized(err: unknown): boolean {
  return axios.isAxiosError(err) && err.response?.status === 401;
}
