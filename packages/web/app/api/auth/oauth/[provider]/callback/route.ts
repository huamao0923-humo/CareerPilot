import type { NextRequest } from 'next/server';
import type { OAuthResult } from '@careerpilot/shared';
import { callBackend, getClientIp } from '@/lib/backend';
import {
  checkCallback,
  isLoginProvider,
  loginMethodsHref,
  oauthErrorFromStatus,
  type OAuthAttempt,
  type OAuthError,
} from '@/lib/oauth';
import { errorResponse, redirectTo } from '@/lib/route-helpers';
import {
  clearCookie,
  OAUTH_COOKIE,
  readJsonCookie,
  SESSION_COOKIE,
  setSessionCookie,
  setSignupCookie,
} from '@/lib/session';
import { safeRedirectPath } from '@/lib/safe-redirect';
import { buildHref } from '@/lib/search-params';

/** Google 或 LINE 登入後導回這裡。 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params;
  if (!isLoginProvider(provider)) return errorResponse(404, '找不到這個項目');

  const attempt = readJsonCookie<OAuthAttempt>(request.cookies.get(OAUTH_COOKIE)?.value);
  const response = await finish(request, provider, attempt);
  clearCookie(response, OAUTH_COOKIE);
  return response;
}

async function finish(request: NextRequest, provider: OAuthAttempt['provider'], attempt: OAuthAttempt | null) {
  const from = safeRedirectPath(attempt?.from);
  const link = attempt?.link === true;
  const fail = (code: OAuthError) =>
    redirectTo(link ? loginMethodsHref({ oauth: code }) : buildHref('/login', { from, oauth: code }));

  const checked = checkCallback(attempt, provider, request.nextUrl.searchParams);
  if ('error' in checked) return fail(checked.error);

  try {
    const res = await callBackend(link ? `/me/login-methods/${provider}` : `/auth/oauth/${provider}/callback`, {
      method: 'POST',
      body: JSON.stringify({ code: checked.code, nonce: attempt!.nonce, codeVerifier: attempt!.codeVerifier }),
      token: link ? request.cookies.get(SESSION_COOKIE)?.value : undefined,
      clientIp: getClientIp(request.headers),
    });
    if (link && res.status === 401) return redirectTo(buildHref('/login', { from: '/profile' }));
    if (!res.ok) return fail(oauthErrorFromStatus(res.status, link));
    if (link) return redirectTo(loginMethodsHref({ linked: provider }));

    const result = (await res.json()) as OAuthResult;
    if (result.status === 'NEEDS_EMAIL') {
      const response = redirectTo('/register/complete');
      setSignupCookie(response, { provider, ticket: result.ticket, from });
      return response;
    }
    const response = redirectTo(from);
    setSessionCookie(response, result.accessToken);
    return response;
  } catch {
    return fail('unavailable');
  }
}
