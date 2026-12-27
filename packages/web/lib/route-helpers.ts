import 'server-only';
import { NextResponse, type NextRequest } from 'next/server';
import type { ApiError, AuthResult } from '@careerpilot/shared';
import { callBackend, getClientIp } from './backend';
import { setSessionCookie } from './session';

const PRIVATE = { 'cache-control': 'private, no-store' };

export function errorResponse(statusCode: number, message: string) {
  return NextResponse.json<ApiError>({ statusCode, message }, { status: statusCode, headers: PRIVATE });
}

export const backendUnavailable = () => errorResponse(502, '服務暫時無法使用，請稍後再試');

/** 會改變資料的請求必須來自本站；瀏覽器對非 GET 請求一定會帶 Origin。 */
export function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  return !!origin && URL.canParse(origin) && new URL(origin).host === host;
}

/** 原樣轉交後端的狀態碼與內容。 */
export async function relay(res: Response): Promise<NextResponse> {
  if (res.status === 204) return new NextResponse(null, { status: 204, headers: PRIVATE });
  const relayed = new NextResponse(await res.text(), { status: res.status, headers: PRIVATE });
  for (const name of ['content-type', 'retry-after']) {
    const value = res.headers.get(name);
    if (value) relayed.headers.set(name, value);
  }
  return relayed;
}

/** 導向站內路徑或第三方登入頁。request.url 的主機固定是 localhost，所以站內一律用相對路徑。 */
export function redirectTo(location: string) {
  return new NextResponse(null, { status: 303, headers: { ...PRIVATE, location } });
}

/** 登入與註冊共用：token 只寫進 httpOnly cookie，回給瀏覽器的只有 user。body 未指定時原樣轉交。 */
export async function authenticate(
  request: NextRequest,
  path: '/auth/login' | '/auth/signup' | '/auth/oauth/complete',
  body?: string,
) {
  if (!isSameOrigin(request)) return errorResponse(403, '不接受來自其他網站的請求');
  try {
    const res = await callBackend(path, {
      method: 'POST',
      body: body ?? (await request.text()),
      clientIp: getClientIp(request.headers),
    });
    if (!res.ok) return await relay(res);
    const { accessToken, user } = (await res.json()) as AuthResult;
    const response = NextResponse.json({ user }, { headers: PRIVATE });
    setSessionCookie(response, accessToken);
    return response;
  } catch {
    return backendUnavailable();
  }
}
