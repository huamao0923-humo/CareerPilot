import 'server-only';
import { cache } from 'react';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { SESSION_COOKIE } from './session';

const BACKEND_URL = process.env.BACKEND_INTERNAL_URL ?? 'http://127.0.0.1:3001';

interface BackendRequest {
  method?: string;
  body?: string;
  token?: string;
  clientIp?: string;
  /** 秒。未指定即不快取。 */
  revalidate?: number;
}

export function callBackend(
  path: string,
  { method = 'GET', body, token, clientIp, revalidate }: BackendRequest = {},
): Promise<Response> {
  const requestHeaders: Record<string, string> = {};
  if (process.env.INTERNAL_API_KEY) requestHeaders['x-internal-key'] = process.env.INTERNAL_API_KEY;
  if (clientIp) requestHeaders['x-client-ip'] = clientIp;
  // 帶 token 的回應因人而異，任何情況都不得進快取
  const shared = revalidate !== undefined && !token;
  // 後端只對明確標示的共用頁面放行限流；單純缺少訪客 IP 不算
  if (shared) requestHeaders['x-shared-fetch'] = '1';
  if (token) requestHeaders.authorization = `Bearer ${token}`;
  if (body) requestHeaders['content-type'] = 'application/json';

  return fetch(`${BACKEND_URL}${path}`, {
    method,
    body,
    headers: requestHeaders,
    signal: AbortSignal.timeout(10_000),
    ...(shared ? { next: { revalidate } } : { cache: 'no-store' as const }),
  });
}

/**
 * 訪客 IP，只看一個標頭：同時接受多個時，代理沒有設定的那個就能由訪客偽造。
 * x-forwarded-for 左側也可由訪客偽造，所以取最右邊、由最近一層代理加上的那一個。
 */
export function getClientIp(requestHeaders: Headers): string | undefined {
  const header = process.env.CLIENT_IP_HEADER || 'x-forwarded-for';
  return requestHeaders.get(header)?.split(',').at(-1)?.trim() || undefined;
}

async function readJson<T>(res: Response, path: string): Promise<T | null> {
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`後端回應 ${res.status}：${path}`);
  return (await res.json()) as T;
}

/**
 * 以下三個給 Server Component 使用。共同約定：
 * null 只代表 404；連線失敗、逾時與其他錯誤一律拋出，交給 error boundary。
 */

/**
 * 公開且人人相同的資料，跨訪客共用快取。快取鍵包含標頭，所以不帶訪客 IP。
 * 過期後的第一位訪客仍會拿到舊資料，所以網友投稿的內容不可用這個，否則下架或刪除後還會出現。
 */
export async function getPublic<T>(path: string, revalidate = 300): Promise<T | null> {
  return readJson<T>(await callBackend(path, { revalidate }), path);
}

/**
 * 公開資料，但依搜尋條件或登入身分而不同，或含有網友投稿的內容；不快取。登入過期時後端會當成訪客。
 * fetch 帶 signal 就不會自動去重，所以用 cache 讓 generateMetadata 與頁面共用同一次請求。
 */
export const getForVisitor = cache(async (path: string): Promise<unknown> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return readJson(await callBackend(path, { token, clientIp: getClientIp(await headers()) }), path);
}) as <T>(path: string) => Promise<T | null>;

/** 需登入的資料；登入過期時導向登入頁，之後回到 returnTo。 */
export async function getForMember<T>(path: string, returnTo: string): Promise<T | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const loginUrl = `/login?from=${encodeURIComponent(returnTo)}`;
  if (!token) redirect(loginUrl);
  const res = await callBackend(path, { token, clientIp: getClientIp(await headers()) });
  if (res.status === 401) redirect(loginUrl);
  return readJson<T>(res, path);
}
