import assert from 'node:assert/strict';
import { test } from 'node:test';
import { displayUrl, isOutdated } from './editorial.ts';

const at = (iso) => Date.parse(iso);

test('查證滿 180 天當天還不算過時，第 181 天的台灣零時起才算', () => {
  // 2026-01-01 加 180 天是 2026-06-30
  assert.equal(isOutdated('2026-01-01', at('2026-01-01T09:00:00+08:00')), false);
  assert.equal(isOutdated('2026-01-01', at('2026-06-30T23:59:59+08:00')), false);
  assert.equal(isOutdated('2026-01-01', at('2026-07-01T00:00:00+08:00')), true);
});

test('網址顯示主機與路徑，還原中文檔名，編碼有誤時不出錯', () => {
  assert.equal(displayUrl('https://example.test/a/112%E5%B9%B4%E5%A0%B1.pdf?x=1'), 'example.test/a/112年報.pdf');
  assert.equal(displayUrl('https://example.test/%E5%B9'), 'example.test/%E5%B9');
});
