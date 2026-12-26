import type { ApiError } from '@careerpilot/shared';

export class ApiRequestError extends Error {
  constructor(
    readonly status: number,
    readonly messages: string[],
  ) {
    super(messages.join('；'));
  }
}

const FALLBACK: Record<number, string> = {
  400: '填寫的內容有誤，請檢查後再試',
  401: '登入已過期，請重新登入',
  403: '你沒有權限進行這個操作',
  404: '找不到這個項目，可能已被移除',
  409: '資料已存在或已被更新，請重新整理後再試',
  429: '操作太頻繁，請稍後再試',
};

export async function toApiRequestError(res: Response): Promise<ApiRequestError> {
  const body = (await res.json().catch(() => null)) as Partial<ApiError> | null;
  return new ApiRequestError(res.status, [body?.message ?? []].flat());
}

/** 後端的中文訊息直接顯示；框架預設的英文訊息改用對應狀態碼的說明。 */
export function readableError(error: unknown): string {
  if (error instanceof ApiRequestError) {
    const chinese = error.messages.filter((message) => /\p{Script=Han}/u.test(message));
    if (chinese.length > 0) return chinese.join('；');
    return FALLBACK[error.status] ?? '服務暫時無法使用，請稍後再試';
  }
  return '連線失敗，請檢查網路後再試';
}
