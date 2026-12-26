/** 頁面收到的查詢字串；同名參數重複時會是陣列 */
export type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type Param = string | string[] | undefined;

/** 取第一個值。後端最多接受 50 字，先截斷，避免亂改網址就看到錯誤畫面。 */
export function textParam(value: Param): string {
  return ([value].flat()[0] ?? '').trim().slice(0, 50);
}

/** 不是合理頁數時一律當成第 1 頁。 */
export function pageParam(value: Param): number {
  const page = Number(textParam(value));
  return Number.isInteger(page) && page >= 1 && page <= 10_000 ? page : 1;
}

/** 資料庫編號；後端的 id 為 PostgreSQL integer，超出範圍會回 400，所以先擋掉。 */
export function idParam(value: Param): number | undefined {
  const text = textParam(value);
  return /^[1-9]\d{0,9}$/.test(text) && Number(text) <= 2_147_483_647 ? Number(text) : undefined;
}

/** 不在選項內的值視為沒有篩選。 */
export function choiceParam<T extends string>(value: Param, choices: readonly T[]): T | undefined {
  const text = textParam(value);
  return choices.find((choice) => choice === text);
}

/** 組出帶查詢字串的路徑，空值略過。 */
export function buildHref(
  pathname: string,
  params: Record<string, string | number | undefined>,
): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value) search.set(key, String(value));
  return search.size > 0 ? `${pathname}?${search}` : pathname;
}
