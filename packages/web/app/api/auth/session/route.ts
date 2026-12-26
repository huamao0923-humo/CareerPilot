import { NextResponse, type NextRequest } from 'next/server';
import type { Me } from '@careerpilot/shared';
import { callBackend, getClientIp } from '@/lib/backend';
import { backendUnavailable, relay } from '@/lib/route-helpers';
import { clearSessionCookie, SESSION_COOKIE } from '@/lib/session';

/** 給導覽列判斷登入狀態：未登入是正常情況，回 { user: null } 而不是 401。 */
export async function GET(request: NextRequest) {
  const headers = { 'cache-control': 'private, no-store' };
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return NextResponse.json({ user: null }, { headers });
  try {
    const res = await callBackend('/me', { token, clientIp: getClientIp(request.headers) });
    if (res.status === 401) {
      const response = NextResponse.json({ user: null }, { headers });
      clearSessionCookie(response);
      return response;
    }
    if (!res.ok) return await relay(res);
    return NextResponse.json({ user: (await res.json()) as Me }, { headers });
  } catch {
    return backendUnavailable();
  }
}
