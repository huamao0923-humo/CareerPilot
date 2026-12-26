import assert from 'node:assert/strict';
import { test } from 'node:test';
import { levelOf, toLevels } from './choropleth.ts';
import { DECILES, decileGroup, describeDecile } from './deciles.ts';

test('十分位：分界點算較高的一組，兩端不外推', () => {
  assert.equal(decileGroup(0), 1);
  assert.equal(decileGroup(DECILES[0] - 1), 1);
  assert.equal(decileGroup(DECILES[0]), 2);
  assert.equal(decileGroup(602_000), 6);
  assert.equal(decileGroup(99_000_000), 10);
  assert.match(describeDecile(6), /50%–60%/);
  assert.match(describeDecile(10), /前 10%/);
  // 統計不含外籍與部分工時，不能說成全國所有人
  for (const group of [1, 6, 10]) assert.match(describeDecile(group), /本國籍全時員工/);
});

test('分級：相同數值同級，每個數值都有級別', () => {
  const values = [1, 2, 2, 2, 3, 4, 5, 6, 7, 8, 9, 100];
  const ranges = toLevels(values);
  assert.equal(ranges.length, 5);
  assert.ok(values.every((value) => levelOf(value, ranges)));
  assert.equal(levelOf(100, ranges), 5);
});

test('分級：資料少於五個時保留最深的級別', () => {
  assert.deepEqual(toLevels([7]).map(({ level }) => level), [5]);
  assert.deepEqual(toLevels([]), []);
});
