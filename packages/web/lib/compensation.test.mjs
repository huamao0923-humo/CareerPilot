import assert from 'node:assert/strict';
import { test } from 'node:test';
import { guaranteedAnnual, totalAnnual, payDivisor } from './compensation.ts';

const offer = {
  baseMonthly: 50_000,
  guaranteedBonusMonths: 2,
  holidayBonusAnnual: 6_000,
  variableBonusAnnual: 80_000,
  stockAnnual: 100_000,
};

test('保障年薪只含底薪與保障年終', () => {
  assert.equal(guaranteedAnnual(offer), 700_000);
  assert.equal(guaranteedAnnual({ baseMonthly: 10_000, guaranteedBonusMonths: 0 }), 120_000);
});

test('總年薪再加上三節、變動獎金與股票', () => {
  assert.equal(totalAnnual(offer), 886_000);
});

test('一位小數的月數不產生浮點誤差，結果一律為整數', () => {
  assert.equal(guaranteedAnnual({ baseMonthly: 58_333, guaranteedBonusMonths: 1.5 }), 787_496); // 787,495.5
  for (let tenths = 0; tenths <= 240; tenths++) {
    const months = tenths / 10;
    // 底薪為 10 的倍數時結果必為整數，可用整數運算核對
    assert.equal(
      guaranteedAnnual({ baseMonthly: 43_210, guaranteedBonusMonths: months }),
      4_321 * (120 + tenths),
    );
  }
});

test('規格允許的最大值仍在安全整數內', () => {
  const max = totalAnnual({
    baseMonthly: 2_000_000,
    guaranteedBonusMonths: 24,
    holidayBonusAnnual: 50_000_000,
    variableBonusAnnual: 50_000_000,
    stockAnnual: 50_000_000,
  });
  assert.equal(max, 222_000_000);
});

test('Offer 圖表以相同的週工時比較，無效工時不影響年薪及月均', () => {
  assert.equal(624000 / payDivisor('annual', 0), 624000);
  assert.equal(624000 / payDivisor('monthly', NaN), 52000);
  assert.equal(624000 / payDivisor('hourly', 40), 300);
  for (const invalid of [0, -1, 170, NaN, Infinity]) {
    assert.equal(payDivisor('hourly', invalid), null);
  }
});
