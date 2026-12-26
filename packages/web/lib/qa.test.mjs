import assert from 'node:assert/strict';
import { test } from 'node:test';
import { qaBodyError, qaLength } from './qa.ts';

test('字數不計首尾空白，表情符號算一個字', () => {
  assert.equal(qaLength('  測試😀 \n'), 3);
});

test('提問 5–100 字、回答 10–300 字，剛好在邊界都可以', () => {
  for (const [kind, min, max] of [['QUESTION', 5, 100], ['ANSWER', 10, 300]]) {
    assert.equal(qaBodyError(kind, '字'.repeat(min)), null);
    assert.equal(qaBodyError(kind, '字'.repeat(max)), null);
    assert.match(qaBodyError(kind, '字'.repeat(min - 1)), /至少/);
    assert.match(qaBodyError(kind, '字'.repeat(max + 1)), /最多/);
  }
  assert.equal(qaBodyError('QUESTION', '   '), '請填寫內容');
});

test('內容不能有網址', () => {
  assert.equal(qaBodyError('ANSWER', '請看 HTTPS://example.test 的說明'), '內容不能有網址');
  assert.equal(qaBodyError('ANSWER', '請看 www.example.test 的說明'), '內容不能有網址');
});
