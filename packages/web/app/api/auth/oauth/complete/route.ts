import type { NextRequest } from 'next/server';
import type { PendingSignup } from '@/lib/oauth';
import { authenticate, errorResponse } from '@/lib/route-helpers';
import { clearCookie, readJsonCookie, SIGNUP_COOKIE } from '@/lib/session';

/** 第一次用第三方登入、對方沒有提供 Email 時，補上 Email 完成註冊。 */
export async function POST(request: NextRequest) {
  const pending = readJsonCookie<PendingSignup>(request.cookies.get(SIGNUP_COOKIE)?.value);
  if (!pending) return errorResponse(400, '登入已逾時，請重新登入');
  const input = (await request.json().catch(() => null)) as { email?: unknown } | null;
  const response = await authenticate(
    request,
    '/auth/oauth/complete',
    JSON.stringify({ ticket: pending.ticket, email: input?.email }),
  );
  if (response.ok) clearCookie(response, SIGNUP_COOKIE);
  return response;
}
