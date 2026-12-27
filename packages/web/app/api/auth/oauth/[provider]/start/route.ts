import type { NextRequest } from 'next/server';
import type { OAuthStart } from '@careerpilot/shared';
import { callBackend, getClientIp } from '@/lib/backend';
import { isLoginProvider, loginMethodsHref, oauthErrorFromStatus, type OAuthError } from '@/lib/oauth';
import { errorResponse, redirectTo } from '@/lib/route-helpers';
import { safeRedirectPath } from '@/lib/safe-redirect';
import { setOAuthCookie } from '@/lib/session';
import { buildHref } from '@/lib/search-params';

/** 由登入頁或帳號頁的連結開啟（CSP 的 form-action 不允許表單導向外站，所以用 GET）。 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params;
  if (!isLoginProvider(provider)) return errorResponse(404, '找不到這個項目');

  const { searchParams } = request.nextUrl;
  const link = searchParams.get('link') === '1';
  const target = safeRedirectPath(searchParams.get('from'));
  // cookie 上限 4 KB，過長的路徑不保留
  const from = target.length > 1000 ? '/' : target;
  const fail = (code: OAuthError) =>
    redirectTo(link ? loginMethodsHref({ oauth: code }) : buildHref('/login', { from, oauth: code }));

  // 連結帳號只能由本站頁面發起，避免別的網站讓登入中的會員連到陌生的第三方帳號
  const site = request.headers.get('sec-fetch-site');
  if (link && site !== 'same-origin') return fail('failed');

  try {
    const res = await callBackend(`/auth/oauth/${provider}/start`, {
      method: 'POST',
      clientIp: getClientIp(request.headers),
    });
    if (!res.ok) return fail(oauthErrorFromStatus(res.status, link));
    const { url, ...secrets } = (await res.json()) as OAuthStart;
    const response = redirectTo(url);
    setOAuthCookie(response, { provider, ...secrets, from, link });
    return response;
  } catch {
    return fail('unavailable');
  }
}
