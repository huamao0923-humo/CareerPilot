const COUNTRIES =
  '美|日|英|德|法|荷|荷蘭|瑞士|瑞典|丹麥|韓|香港|新加坡|馬來西亞|大陸|澳|澳大利亞|加拿大|愛爾蘭|開曼群島|薩摩亞|塞席爾|貝里斯|百慕達|模里西斯|(英屬)?(維京|維爾京|蓋曼|開曼|百慕達)(群島)?';
const PREFIX = new RegExp(`^(台灣|(${COUNTRIES})商)`);

/** 名稱的比對用寫法：全形轉半形、去空白、臺＝台、不分大小寫 */
export function normalizeCompanyName(name: string): string {
  return name
    .normalize('NFKC')
    .replace(/\s/g, '')
    .replaceAll('臺', '台')
    .toUpperCase();
}

/** 搜尋用：再去掉開頭的「台灣」與「美商」這類國別，輸入品牌名就找得到 */
export function registerKey(name: string): string {
  const normalized = normalizeCompanyName(name);
  return normalized.replace(PREFIX, '') || normalized;
}
