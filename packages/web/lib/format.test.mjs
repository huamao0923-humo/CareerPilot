import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatPeriod } from './format.ts';

test('期間可能是月份或半年', () => {
  assert.equal(formatPeriod('2026-03'), '2026 年 3 月');
  assert.equal(formatPeriod('2026-H1'), '2026 年上半年');
  assert.equal(formatPeriod('2026-H2'), '2026 年下半年');
});
