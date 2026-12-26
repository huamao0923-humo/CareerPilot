import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applyLink, checkDraft, emptyDraft, parseNumber } from './draft.ts';

const NOW = new Date(2026, 2, 15); // 2026 年 3 月

function filled(open) {
  const draft = emptyDraft();
  return {
    ...draft,
    company: { id: 1, name: '測試甲公司' },
    roleSlug: 'test-role',
    jobTitle: ' 測試職稱 ',
    open: { interview: false, salary: false, ...open },
    interview: {
      ...draft.interview,
      year: '2026',
      month: '3',
      result: 'OFFER',
      difficulty: '3',
      process: '字'.repeat(50),
    },
    salary: {
      ...draft.salary,
      kind: 'CURRENT',
      year: '2026',
      baseMonthly: '45,000',
      guaranteedBonusMonths: '1.5',
      holidayBonusAnnual: '0',
      variableBonusAnnual: '0',
      stockAnnual: '0',
      yearsExperience: '3',
    },
  };
}

test('空白表單列出共同欄位，並要求至少一段', () => {
  const { errors } = checkDraft(emptyDraft(), NOW);
  assert.deepEqual(Object.keys(errors), ['company', 'role', 'open', 'jobTitle']);
});

test('只送出展開的段落，選填空白不送', () => {
  const { errors, input } = checkDraft(filled({ interview: true }), NOW);
  assert.deepEqual(errors, {});
  assert.deepEqual(JSON.parse(JSON.stringify(input)), {
    companyId: 1,
    roleSlug: 'test-role',
    jobTitle: '測試職稱',
    interview: { interviewMonth: '2026-03', result: 'OFFER', difficulty: 3, process: '字'.repeat(50) },
  });
});

test('薪資數字接受千分位，並符合合約格式', () => {
  const { errors, input } = checkDraft(filled({ salary: true }), NOW);
  assert.deepEqual(errors, {});
  assert.deepEqual(JSON.parse(JSON.stringify(input.salary)), {
    kind: 'CURRENT',
    year: 2026,
    baseMonthly: 45000,
    guaranteedBonusMonths: 1.5,
    holidayBonusAnnual: 0,
    variableBonusAnnual: 0,
    stockAnnual: 0,
    yearsExperience: 3,
  });
  assert.equal(input.interview, undefined);
});

test('新公司送 newCompanyName，不送 companyId', () => {
  const { input } = checkDraft(
    { ...filled({ salary: true }), company: { id: null, name: '測試乙公司' } },
    NOW,
  );
  assert.equal(input.newCompanyName, '測試乙公司');
  assert.ok(!('companyId' in input));
});

test('獎金空白時不默默當成 0', () => {
  const draft = filled({ salary: true });
  draft.salary.stockAnnual = '';
  assert.deepEqual(Object.keys(checkDraft(draft, NOW).errors), ['stockAnnual']);
});

test('超出合理範圍、小數與非數字都擋下', () => {
  const errorsFor = (patch) => {
    const draft = filled({ salary: true });
    Object.assign(draft.salary, patch);
    return Object.keys(checkDraft(draft, NOW).errors);
  };
  for (const baseMonthly of ['9999', '2000001', '45000.5', '4萬5', '-1'])
    assert.deepEqual(errorsFor({ baseMonthly }), ['baseMonthly'], baseMonthly);
  for (const guaranteedBonusMonths of ['24.1', '1.25'])
    assert.deepEqual(errorsFor({ guaranteedBonusMonths }), ['guaranteedBonusMonths']);
  for (let tenths = 0; tenths <= 240; tenths++)
    assert.deepEqual(errorsFor({ guaranteedBonusMonths: String(tenths / 10) }), []);
});

test('未來的面試月份、過短的流程與考題都擋下', () => {
  const draft = filled({ interview: true });
  Object.assign(draft.interview, {
    month: '4',
    process: ` ${'字'.repeat(49)} `,
    questions: ['', '短', '一般考題'],
  });
  const { errors, input } = checkDraft(draft, NOW);
  assert.deepEqual(Object.keys(errors).sort(), ['interviewMonth', 'process', 'question-1']);
  assert.deepEqual(input.interview.questions, ['短', '一般考題']);
});

test('網址帶來的公司與職務蓋過草稿，並回傳舊值；其他內容不變', () => {
  const company = { id: 2, name: '測試乙公司' };
  const draft = filled({ interview: true });
  assert.deepEqual(applyLink(draft, company, 'other-role'), {
    company: { id: 1, name: '測試甲公司' },
    roleSlug: 'test-role',
  });
  assert.deepEqual(draft, { ...filled({ interview: true }), company, roleSlug: 'other-role' });
  // 相同、原本空白或網址沒帶時不用說明
  const unchanged = { company: null, roleSlug: null };
  assert.deepEqual(applyLink(draft, company, 'other-role'), unchanged);
  assert.deepEqual(applyLink(draft), unchanged);
  assert.deepEqual(draft.company, company);
  const empty = emptyDraft();
  assert.deepEqual(applyLink(empty, company, 'test-role'), unchanged);
  assert.deepEqual([empty.company, empty.roleSlug], [company, 'test-role']);
});

test('parseNumber 接受全形數字，空白不是 0', () => {
  assert.equal(parseNumber('４５，０００'), 45000);
  assert.ok(Number.isNaN(parseNumber('')));
});
