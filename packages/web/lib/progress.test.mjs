import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  checkProgress,
  daysWaiting,
  describeStatsStatus,
  draftFromProgress,
  emptyProgress,
  groupProgress,
  timelineOrder,
  recentMonths,
  taipeiDate,
} from './progress.ts';

const TODAY = '2026-12-26';
const company = { id: 1, name: '測試甲公司' };

const draft = (patch) => ({
  ...emptyProgress(company, 'test-role'),
  stage: 'FIRST_INTERVIEW',
  outcome: 'REJECTED',
  month: '2026-12',
  waitBand: 'D14',
  ...patch,
});
const report = (patch) => ({
  id: 1,
  company,
  role: { slug: 'test-role', name: '測試職務' },
  stage: 'FIRST_INTERVIEW',
  outcome: 'WAITING',
  month: '2026-12',
  waitingSince: '2026-12-10',
  waitBand: null,
  salaryTiming: null,
  shareInStats: false,
  statsStatus: 'PRIVATE',
  ...patch,
});

test('天數以台灣日期計算，跨月也正確', () => {
  assert.equal(taipeiDate(new Date('2026-12-25T15:59:59Z')), '2026-12-25');
  assert.equal(taipeiDate(new Date('2026-12-25T16:00:00Z')), TODAY);
  assert.equal(daysWaiting(TODAY, TODAY), 0);
  assert.equal(daysWaiting('2026-11-26', TODAY), 30);
});

test('月份從本月往前到兩年前的同一個月', () => {
  const months = recentMonths('2026-01-31');
  assert.deepEqual([months[0], months[1], months.at(-1)], ['2026-01', '2025-12', '2024-01']);
});

test('空白表單列出必填欄位，統計預設不勾', () => {
  const { errors, input } = checkProgress(emptyProgress(null, null), TODAY);
  assert.deepEqual(Object.keys(errors), ['company', 'role', 'stage', 'outcome']);
  assert.equal(input.shareInStats, false);
});

test('清單上沒有的公司改送名稱', () => {
  const { errors, input } = checkProgress(draft({ company: { id: null, name: '測試新公司' } }), TODAY);
  assert.deepEqual(errors, {});
  assert.deepEqual([input.companyId, input.newCompanyName], [undefined, '測試新公司']);
});

test('只送出該結果需要的欄位', () => {
  const sent = (patch) => {
    const { errors, input } = checkProgress(draft({ waitingSince: '2026-12-10', month: '2026-11', ...patch }), TODAY);
    assert.deepEqual(errors, {});
    return Object.keys(input).filter((key) => ['waitingSince', 'month', 'waitBand', 'salaryTiming'].includes(key));
  };
  assert.deepEqual(sent({ outcome: 'WAITING' }), ['waitingSince']);
  for (const outcome of ['ADVANCED', 'OFFER', 'REJECTED']) assert.deepEqual(sent({ outcome }), ['month', 'waitBand']);
  for (const outcome of ['NO_REPLY', 'WITHDRAWN']) assert.deepEqual(sent({ outcome }), ['month']);
  assert.deepEqual(sent({ outcome: 'NO_REPLY', salaryTiming: 'NOT_YET' }), ['month', 'salaryTiming']);
});

test('等待起始日限一年前到今天，月份限兩年內', () => {
  const errorsFor = (patch) => Object.keys(checkProgress(draft(patch), TODAY).errors);
  for (const waitingSince of ['', '2025-12-25', '2026-12-27'])
    assert.deepEqual(errorsFor({ outcome: 'WAITING', waitingSince }), ['waitingSince'], waitingSince);
  for (const waitingSince of ['2025-12-26', TODAY])
    assert.deepEqual(errorsFor({ outcome: 'WAITING', waitingSince }), []);
  for (const month of ['', '2024-11', '2027-01']) assert.deepEqual(errorsFor({ month }), ['month'], month);
  assert.deepEqual(errorsFor({ waitBand: '' }), ['waitBand']);
});

test('這個月到今天還沒超過 30 天，不能選超過 30 天或沒消息', () => {
  const errorsFor = (patch, today = TODAY) => Object.keys(checkProgress(draft(patch), today).errors);
  for (const patch of [{ outcome: 'NO_REPLY' }, { waitBand: 'OVER_30' }]) {
    assert.deepEqual(errorsFor(patch), ['month']);
    assert.deepEqual(errorsFor({ ...patch, month: '2026-11' }), []);
    // 11 月 1 日到 12 月 1 日剛好 30 天，到 2 日才超過
    assert.deepEqual(errorsFor({ ...patch, month: '2026-11' }, '2026-12-01'), ['month']);
    assert.deepEqual(errorsFor({ ...patch, month: '2026-11' }, '2026-12-02'), []);
  }
  // 改成不需要級距的結果後，先前選的級距不影響
  assert.deepEqual(errorsFor({ outcome: 'WITHDRAWN', waitBand: 'OVER_30' }), []);
});

test('舊紀錄的日期沒改就能儲存，改成別的過期日期不行', () => {
  const errorsFor = (patch, saved) => Object.keys(checkProgress(draft(patch), TODAY, draft(saved)).errors);
  assert.deepEqual(errorsFor({ month: '2024-10' }, { month: '2024-10' }), []);
  assert.deepEqual(errorsFor({ month: '2024-09' }, { month: '2024-10' }), ['month']);
  assert.deepEqual(errorsFor({ month: '' }, { month: '' }), ['month']);
  const waiting = (waitingSince) => ({ outcome: 'WAITING', waitingSince });
  assert.deepEqual(errorsFor(waiting('2025-01-01'), waiting('2025-01-01')), []);
  assert.deepEqual(errorsFor(waiting('2025-01-02'), waiting('2025-01-01')), ['waitingSince']);
  assert.deepEqual(errorsFor(waiting(''), waiting('')), ['waitingSince']);
});

test('還在等的紀錄先帶好月份，等待級距要自己選', () => {
  const next = { ...draftFromProgress(report({ waitingSince: '2026-11-20', month: '2026-11' })), outcome: 'OFFER' };
  assert.deepEqual(Object.keys(checkProgress(next, TODAY).errors), ['waitBand']);
  const { errors, input } = checkProgress({ ...next, waitBand: 'D7' }, TODAY);
  assert.deepEqual(errors, {});
  assert.deepEqual(input, {
    companyId: 1,
    roleSlug: 'test-role',
    stage: 'FIRST_INTERVIEW',
    outcome: 'OFFER',
    month: '2026-11',
    waitBand: 'D7',
    shareInStats: false,
  });
});

test('已有結果的紀錄沿用原本填的內容', () => {
  const next = draftFromProgress(report({ outcome: 'REJECTED', waitingSince: null, waitBand: 'D7' }));
  assert.deepEqual([next.waitingSince, next.waitBand, next.month], ['', 'D7', '2026-12']);
});

test('同公司同職務放一起，順序照最近更新', () => {
  const other = { slug: 'other-role', name: '另一個職務' };
  const ids = groupProgress([report({ id: 3 }), report({ id: 2, role: other }), report({ id: 1 })]).map((group) =>
    group.map(({ id }) => id),
  );
  assert.deepEqual(ids, [[3, 1], [2]]);
});

test('還在等的紀錄不會說成已計入', () => {
  assert.match(describeStatsStatus({ statsStatus: 'INCLUDED', outcome: 'WAITING' }), /更新結果後/);
  assert.match(describeStatsStatus({ statsStatus: 'UNVERIFIED', outcome: 'OFFER' }), /還沒計入/);
});

test('時間軸按月份及新增順序排列，不改動最近更新清單', () => {
  const items = [
    report({ id: 3, month: '2026-11' }),
    report({ id: 4, month: '2026-10' }),
    report({ id: 1, month: '2026-11' }),
  ];
  assert.deepEqual(timelineOrder(items).map(({ id }) => id), [4, 1, 3]);
  assert.deepEqual(items.map(({ id }) => id), [3, 4, 1]);
});
