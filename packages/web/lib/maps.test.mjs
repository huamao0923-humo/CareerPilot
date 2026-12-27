import assert from 'node:assert/strict';
import { test } from 'node:test';
import { levelOf, toLevels, regionRank, yearChange } from './choropleth.ts';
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

test('縣市並列名次、零職缺及未公布資料分開處理', () => {
  const values = { 甲: 25, 乙: 25, 丙: 20, 丁: 0 };
  assert.equal(regionRank(values, '乙'), 1);
  assert.equal(regionRank(values, '丙'), 3);
  assert.equal(regionRank(values, '丁'), 4);
  assert.equal(regionRank(values, '金門縣'), null);
  assert.equal(regionRank(values, '全國'), null);
});

test('年增率顯示漲跌，沒有基期就不顯示', () => {
  assert.equal(yearChange(530000, 500000), 6);
  assert.equal(yearChange(450000, 600000), -25);
  assert.equal(yearChange(450000, 450000), 0);
  assert.equal(yearChange(450000, undefined), null);
  assert.equal(yearChange(450000, 0), null);
});
