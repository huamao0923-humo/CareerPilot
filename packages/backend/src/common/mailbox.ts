/**
 * 同一個信箱只算一人：忽略「+標籤」，Gmail 另外忽略句點。
 * SQL 運算式，u 為 users；只在資料庫內比對，不回傳。
 */
export const MAILBOX = `
  CASE WHEN u.email ~ '@(gmail|googlemail)[.]com$'
    THEN replace(regexp_replace(u.email, '([+].*)?@.*$', ''), '.', '') || '@gmail.com'
    ELSE regexp_replace(u.email, '[+].*@', '@')
  END`;
