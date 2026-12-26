import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatJobSalary } from './jobs.ts';

const show = (salaryType, salaryMin = null, salaryMax = null) => formatJobSalary({ salaryType, salaryMin, salaryMax });

test('職缺薪資：區間、單一金額與只有下限', () => {
  assert.equal(show('MONTHLY', 32000, 38000), '月薪 32,000–38,000 元');
  assert.equal(show('HOURLY', 200, 200), '時薪 200 元');
  assert.equal(show('DAILY', 1800), '日薪 1,800 元以上');
  assert.equal(show('OVER_40K'), '月薪 40,000 元以上');
});

test('職缺薪資：明顯填錯的金額不顯示', () => {
  assert.equal(show('HOURLY', 44000), '薪資請看原始頁面');
  assert.equal(show('MONTHLY', 30000, 5000000), '薪資請看原始頁面');
  assert.equal(show('MONTHLY'), '薪資請看原始頁面');
});
