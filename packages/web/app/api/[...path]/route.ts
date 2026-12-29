import type { NextRequest } from 'next/server';
import { callBackend, getClientIp } from '@/lib/backend';
import { backendUnavailable, errorResponse, isSameOrigin, relay } from '@/lib/route-helpers';
import { clearSessionCookie, SESSION_COOKIE } from '@/lib/session';

/** 瀏覽器可以呼叫的後端路徑；不在清單上的一律 404。 */
const ALLOWED: Record<string, RegExp[]> = {
  GET: [
    /^companies(\/search|\/register|\/industries|\/\d+(\/salaries|\/progress|\/workplace)?)?$/,
    /^roles(\/[a-z0-9-]+(\/qa)?)?$/,
    /^interviews(\/[0-9a-f-]{36})?$/,
    /^stats\/overview$/,
    /^me(\/submissions|\/progress|\/workplace|\/qa)?$/,
    /^admin\/(submissions|reports|editorial|qa|progress|workplace)$/,
  ],
  POST: [
    /^auth\/((forgot|reset)-password|verify-email)$/,
    /^submissions$/,
    /^reports$/,
    /^me\/submissions\/\d+\/confirm$/,
    /^me\/(verify-email|progress|workplace|experiences)$/,
    /^roles\/[a-z0-9-]+\/(questions|answers)$/,
    /^admin\/submissions\/\d+\/actions$/,
    /^admin\/reports\/\d+\/resolve$/,
    /^admin\/(editorial|qa)\/\d+\/actions$/,
    /^admin\/(progress|workplace|authors)\/actions$/,
    /^admin\/companies\/\d+\/(activate|merge)$/,
    /^admin\/members\/\d+\/actions$/,
  ],
  PUT: [/^me\/profile$/, /^me\/(progress|workplace|experiences)\/\d+$/],
  PATCH: [/^admin\/companies\/\d+$/],
  DELETE: [/^me(\/(submissions|progress|workplace|qa|experiences)\/\d+|\/login-methods\/(google|line))?$/],
};

async function proxy(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { method } = request;
  const path = (await params).path.join('/');
  if (!ALLOWED[method]?.some((pattern) => pattern.test(path))) return errorResponse(404, '找不到這個項目');
  if (method !== 'GET' && !isSameOrigin(request)) return errorResponse(403, '不接受來自其他網站的請求');

  try {
    const res = await callBackend(`/${path}${request.nextUrl.search}`, {
      method,
      body: method === 'GET' ? undefined : await request.text(),
      token: request.cookies.get(SESSION_COOKIE)?.value,
      clientIp: getClientIp(request.headers),
    });
    const response = await relay(res);
    if (method === 'DELETE' && path === 'me' && res.ok) clearSessionCookie(response);
    return response;
  } catch {
    return backendUnavailable();
  }
}

export { proxy as GET, proxy as POST, proxy as PUT, proxy as PATCH, proxy as DELETE };
