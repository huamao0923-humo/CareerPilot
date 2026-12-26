const ONE_DAY = 24 * 60 * 60 * 1000;

/** 查證日期距今超過 180 天。verifiedAt 為台灣日期 'YYYY-MM-DD'，滿 181 天的零時起才算。 */
export function isOutdated(verifiedAt: string, now = Date.now()): boolean {
  return now - Date.parse(`${verifiedAt}T00:00:00+08:00`) >= 181 * ONE_DAY;
}

/** 網址的主機與路徑；中文檔名還原成文字，編碼有誤時照原樣顯示。 */
export function displayUrl(url: string): string {
  const { host, pathname } = new URL(url);
  try {
    return host + decodeURI(pathname);
  } catch {
    return host + pathname;
  }
}
