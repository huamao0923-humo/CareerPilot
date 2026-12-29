import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkWorkplace, draftFor, WORKPLACE_THEMES } from './workplace.ts';

const company = { id: 1, name: '測試甲公司' };
const questions = WORKPLACE_THEMES.flatMap((theme) => theme.questions);
const saved = {
  company,
  employment: 'FORMER',
  answers: { ...Object.fromEntries(questions.map(({ id }) => [id, null])), leave: 'NO' },
  statsStatus: 'PENDING',
};

test('十題不重複，每題三個選項文字都不同', () => {
  assert.equal(new Set(questions.map(({ id }) => id)).size, 10);
  for (const { id, options } of questions) assert.equal(new Set(Object.values(options)).size, 3, id);
});

test('空白表單列出必填，至少要回答一題', () => {
  assert.deepEqual(Object.keys(checkWorkplace(draftFor(null, [])).errors), ['company', 'employment', 'answers']);
});

test('只送出有回答的題目', () => {
  const { errors, companyId, input } = checkWorkplace({
    company,
    employment: 'CURRENT',
    answers: { leave: 'YES', bond: undefined },
  });
  assert.deepEqual(errors, {});
  assert.equal(companyId, 1);
  assert.deepEqual(input, { employment: 'CURRENT', leave: 'YES' });
});

test('清單上沒有的公司沒有編號', () => {
  const draft = { company: { id: null, name: '測試新公司' }, employment: 'CURRENT', answers: { leave: 'YES' } };
  const { errors, companyId } = checkWorkplace(draft);
  assert.deepEqual([errors, companyId], [{}, null]);
});

test('選了填過的公司會帶出原本的回答，別家公司則是空白', () => {
  assert.deepEqual(draftFor(company, [saved]), { company, employment: 'FORMER', answers: { leave: 'NO' } });
  const other = { id: 2, name: '測試乙公司' };
  assert.deepEqual(draftFor(other, [saved]), { company: other, employment: '', answers: {} });
});
