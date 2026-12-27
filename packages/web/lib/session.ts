import type { NextResponse } from 'next/server';
import type { OAuthAttempt, PendingSignup } from './oauth';

export const SESSION_COOKIE = 'cp_session';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
} as const;

export function setSessionCookie(res: NextResponse, token: string) {
  // 與後端 JWT 效期（24 小時）一致
  res.cookies.set(SESSION_COOKIE, token, { ...COOKIE_OPTIONS, maxAge: 60 * 60 * 24 });
}

export function clearSessionCookie(res: NextResponse) {
  res.cookies.set(SESSION_COOKIE, '', { ...COOKIE_OPTIONS, maxAge: 0 });
}

/** 第三方登入過程的短期 cookie，用完即清除 */
export const OAUTH_COOKIE = 'cp_oauth';
export const SIGNUP_COOKIE = 'cp_signup';

export function setOAuthCookie(res: NextResponse, attempt: OAuthAttempt) {
  res.cookies.set(OAUTH_COOKIE, JSON.stringify(attempt), { ...COOKIE_OPTIONS, maxAge: 60 * 10 });
}

export function setSignupCookie(res: NextResponse, pending: PendingSignup) {
  // 與後端 ticket 效期（15 分鐘）一致
  res.cookies.set(SIGNUP_COOKIE, JSON.stringify(pending), { ...COOKIE_OPTIONS, maxAge: 60 * 15 });
}

export function clearCookie(res: NextResponse, name: typeof OAUTH_COOKIE | typeof SIGNUP_COOKIE) {
  res.cookies.set(name, '', { ...COOKIE_OPTIONS, maxAge: 0 });
}

export function readJsonCookie<T>(value: string | undefined): T | null {
  try {
    return value ? (JSON.parse(value) as T) : null;
  } catch {
    return null;
  }
}
