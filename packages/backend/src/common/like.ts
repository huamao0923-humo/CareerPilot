/** 跳脫 LIKE 萬用字元，並把「臺」視同「台」；欄位端需配合 replace(col, '臺', '台')。 */
export function likeTerm(term: string): string {
  return term.replace(/[\\%_]/g, '\\$&').replaceAll('臺', '台');
}
