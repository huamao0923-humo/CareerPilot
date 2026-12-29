import type { LoginProvider } from '@careerpilot/shared';

export const PROVIDER_NAMES: Record<LoginProvider, string> = { google: 'Google', line: 'LINE' };

export function isLoginProvider(value: unknown): value is LoginProvider {
  return typeof value === 'string' && Object.hasOwn(PROVIDER_NAMES, value);
}

const MESSAGES = {
  cancelled: '你取消了登入。可以再試一次，或改用其他方式。',
  expired: '登入已逾時，請再試一次。',
  failed: '登入沒有完成，請再試一次。',
  busy: '操作太頻繁，請稍後再試。',
  unavailable: '目前連不上登入服務，請稍後再試。',
  suspended: '這個帳號已停用，無法登入。',
  conflict: '這個 Email 已經註冊過了。請先用原本的方式登入，再到帳號頁連結。',
  'link-conflict': '沒有連結成功。這個帳號已經屬於另一個會員，或你已經連結了同一種登入方式的另一個帳號。',
};
export type OAuthError = keyof typeof MESSAGES;

/** 網址上的 ?oauth= 代碼 → 說明；不認得的代碼不顯示 */
export function oauthErrorMessage(code: string | undefined): string | undefined {
  return code && Object.hasOwn(MESSAGES, code) ? MESSAGES[code as OAuthError] : undefined;
}

/** LINE、Facebook、Instagram 的內建瀏覽器；Google 不允許在這裡登入，會停在它的錯誤頁 */
export function isInAppBrowser(userAgent: string | null): boolean {
  return /\bLine\/|\bFBA[NV]\/|\bInstagram\b/.test(userAgent ?? '');
}

/** 帳號頁的「登入方式」區塊，連結的結果顯示在那裡 */
export function loginMethodsHref(result: { oauth: OAuthError } | { linked: LoginProvider }): string {
  return `/profile?${new URLSearchParams(result)}#login-methods`;
}

/** 後端的錯誤狀態碼 → 代碼 */
export function oauthErrorFromStatus(status: number, linking: boolean): OAuthError {
  if (status === 409) return linking ? 'link-conflict' : 'conflict';
  if (status === 403 && !linking) return 'suspended';
  if (status === 429) return 'busy';
  return status >= 500 ? 'unavailable' : 'failed';
}

/** 開始登入時存進 httpOnly cookie，回來時用來確認是同一個瀏覽器發起的 */
export interface OAuthAttempt {
  provider: LoginProvider;
  state: string;
  nonce: string;
  codeVerifier: string;
  /** 登入後要回到的站內路徑 */
  from: string;
  /** 是從帳號頁連結，不是登入 */
  link: boolean;
}

/** 第一次登入、還要填 Email 時存進 httpOnly cookie */
export interface PendingSignup {
  provider: LoginProvider;
  ticket: string;
  from: string;
}

/** 檢查對方導回來的參數；通過時回傳授權碼 */
export function checkCallback(
  attempt: OAuthAttempt | null,
  provider: LoginProvider,
  params: URLSearchParams,
): { code: string } | { error: OAuthError } {
  if (!attempt) return { error: 'expired' };
  if (attempt.provider !== provider || !attempt.state || params.get('state') !== attempt.state) return { error: 'failed' };
  // Google 回 access_denied，LINE 回 ACCESS_DENIED
  const denied = params.get('error');
  if (denied) return { error: denied.toLowerCase() === 'access_denied' ? 'cancelled' : 'failed' };
  const code = params.get('code');
  return code ? { code } : { error: 'failed' };
}
