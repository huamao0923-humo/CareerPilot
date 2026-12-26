import { hasUrl } from './has-url';

describe('hasUrl', () => {
  it.each([
    'https://example.test/a',
    '請看HTTP://EXAMPLE.TEST',
    'line://ti/p/abc',
    '到 www.example.test 看',
    '我寫在example.com喔',
    'example.com.tw',
    '寄到 someone@example.org',
    '加我 lin.ee/abc123',
    't.me/abc',
    'ｅｘａｍｐｌｅ．ｃｏｍ',
  ])('「%s」有網址', (text) => {
    expect(hasUrl(text)).toBe(true);
  });

  it.each([
    '會問 Node.js/Express 與 Vue.js 的差別嗎？',
    '用過 ASP.NET、.NET 8 或 C#.NET 嗎？',
    'socket.io 和 java.net.URL 的用法',
    '薪資約 3.5 萬。面試/測驗都有',
    '時間複雜度 O(n log n)，比例是 1:2',
  ])('「%s」沒有網址', (text) => {
    expect(hasUrl(text)).toBe(false);
  });
});
