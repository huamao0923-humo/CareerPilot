/** 只接受站內頁面（含 # 錨點），避免 ?from= 被拿來把人導到外站，或在登入後觸發 /api 的動作。 */
export function safeRedirectPath(value: string | null | undefined): string {
  const base = 'http://same-site.invalid';
  if (!value?.startsWith('/') || !URL.canParse(value, base)) return '/';
  const url = new URL(value, base);
  // '/.//evil.com' 正規化後 pathname 會變成 '//evil.com'，瀏覽器會當成外站
  if (url.origin !== base || url.pathname.startsWith('//')) return '/';
  // 先解碼再比對：/%61pi 也會對應到 /api
  if (/^\/+api(\/|$)/i.test(decodePath(url.pathname))) return '/';
  return url.pathname + url.search + url.hash;
}

function decodePath(pathname: string): string {
  try {
    return decodeURIComponent(pathname);
  } catch {
    return pathname;
  }
}
