import { NextResponse, type NextRequest } from 'next/server';
import type { AuthResult } from '@careerpilot/shared';
import { callBackend } from '@/lib/backend';
import { errorResponse, isSameOrigin } from '@/lib/route-helpers';
import { setSessionCookie } from '@/lib/session';

/** 只在本機開發使用；帳密由後端 npm run seed:dev 建立，正式環境沒有這些帳號 */
const HOME = { member: '/profile', moderator: '/admin' };

export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV !== 'development') return errorResponse(404, '找不到頁面');
  if (!isSameOrigin(request)) return errorResponse(403, '不接受來自其他網站的請求');

  const name = (await request.formData()).get('as') === 'moderator' ? 'moderator' : 'member';
  const res = await callBackend('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: `${name}@dev.test`, password: 'dev-only-password' }),
  });
  if (!res.ok) return errorResponse(res.status, '登入失敗，請先在後端執行 npm run seed:dev');

  const { accessToken } = (await res.json()) as AuthResult;
  // request.url 的主機固定是 localhost；用相對路徑，從 127.0.0.1 開啟時 cookie 才對得上
  const response = new NextResponse(null, { status: 303, headers: { location: HOME[name] } });
  setSessionCookie(response, accessToken);
  return response;
}
