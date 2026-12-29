import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkExperience, checkIdentity, experienceDraft, identityDraft, sortExperiences } from './profile.ts';

const NOW = '2026-12';
const saved = {
  id: 1,
  companyName: '虛構公司',
  jobTitle: '會計',
  startMonth: '2020-03',
  endMonth: '2022-08',
  description: null,
};

test('身分：只有暱稱必填，沒填的送出 null', () => {
  const empty = { nickname: ' 小明 ', jobStatus: null, role: null, yearsExperience: null, city: null, experiences: [] };
  assert.deepEqual(checkIdentity(identityDraft(empty)), {
    errors: {},
    input: { nickname: '小明', jobStatus: null, roleSlug: null, yearsExperience: null, city: null },
  });
});

test('身分：年資 0 不會變成沒填，全形數字可以，其他擋下', () => {
  const draft = { nickname: '小明', jobStatus: '', roleSlug: '', yearsExperience: '0', city: '' };
  assert.equal(checkIdentity(draft).input.yearsExperience, 0);
  assert.equal(checkIdentity({ ...draft, yearsExperience: '１２' }).input.yearsExperience, 12);
  for (const yearsExperience of ['-1', '1.5', '61', '三']) {
    assert.ok(checkIdentity({ ...draft, yearsExperience }).errors.yearsExperience, yearsExperience);
  }
});

test('經歷：讀出再儲存內容不變，在職也一樣', () => {
  for (const item of [saved, { ...saved, endMonth: null, description: '內容' }]) {
    const { errors, input } = checkExperience(experienceDraft(item), NOW);
    assert.deepEqual(errors, {});
    assert.deepEqual({ id: item.id, ...input }, item);
  }
});

test('經歷：空白表單列出必填；勾選在職就不用填離職時間', () => {
  const draft = experienceDraft();
  assert.deepEqual(Object.keys(checkExperience(draft, NOW).errors), ['companyName', 'jobTitle', 'startMonth', 'endMonth']);
  assert.equal(checkExperience({ ...draft, isCurrent: true }, NOW).errors.endMonth, undefined);
});

test('經歷：擋下未來的月份與早於到職的離職時間', () => {
  const draft = experienceDraft(saved);
  assert.ok(checkExperience({ ...draft, endYear: '2027', endMonth: '01' }, NOW).errors.endMonth);
  assert.ok(checkExperience({ ...draft, endYear: '2020', endMonth: '02' }, NOW).errors.endMonth);
  assert.deepEqual(checkExperience({ ...draft, endYear: '2020', endMonth: '03' }, NOW).errors, {});
});

test('經歷：在職的在前，其餘由近到遠', () => {
  const list = [saved, { ...saved, id: 2, endMonth: null }, { ...saved, id: 3, endMonth: '2024-01' }];
  assert.deepEqual(sortExperiences(list).map(({ id }) => id), [2, 3, 1]);
});
