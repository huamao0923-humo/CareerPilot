import assert from 'node:assert/strict';
import { test } from 'node:test';
import { searchRoles, withoutOther } from './roles.ts';

const role = (slug, name, category, aliases = []) => ({ slug, name, category, aliases });
const roles = [
  role('category', '測試職務一', '會計'),
  role('alias', '測試職務二', '金融', ['會計助理']),
  role('contains', '資深會計', '金融'),
  role('prefix', '會計主管', '金融'),
  role('exact', '會計', '金融'),
  role('unrelated', '測試職務三', '餐飲'),
  role('other', '其他職務', '其他'),
];
const slugs = (query) => searchRoles(roles, query).map(({ slug }) => slug);

test('相符程度高的職務排前面，其他職務固定在最後', () => {
  assert.deepEqual(slugs(' 會計 '), ['exact', 'prefix', 'contains', 'alias', 'category', 'other']);
});

test('沒有關鍵字時維持原本順序，找不到時仍可選其他職務', () => {
  assert.deepEqual(slugs(''), roles.map(({ slug }) => slug));
  assert.deepEqual(slugs('太空人'), ['other']);
  assert.deepEqual(searchRoles(withoutOther(roles), '太空人'), []);
});
