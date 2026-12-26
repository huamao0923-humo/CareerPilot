const URL_PATTERNS = [
  /[a-z][a-z0-9+.-]*:\/\//,
  /www\./,
  // 常見網域。排除 ASP.NET、java.net.URL 這類技術名稱
  /(?<=[a-z0-9-])(?<!\b(?:asp|ado|vb|system)(?=\.net))\.(?:com|net|org|tw|cc|biz|info|xyz)(?![a-z0-9-]|\.[a-z])/,
  // 短網址與其他網域要有路徑才算，socket.io、Node.js/Express 不受影響
  /[a-z0-9-]\.(?:me|io|co|ee|ly|gl|gg|be|ai|dev|app|page|link|site|shop|online|store|tv|to|us|jp|cn|hk)\/[a-z0-9@_~-]/,
];

/** 內文是否有網址；全形字元視同半形。漏掉的由審核員把關。 */
export function hasUrl(text: string): boolean {
  const normalized = text.normalize('NFKC').toLowerCase();
  return URL_PATTERNS.some((pattern) => pattern.test(normalized));
}
