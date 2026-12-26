import type {
  InterviewDetail,
  InterviewListItem,
  MySubmission,
  Paginated,
} from '@careerpilot/shared';
import {
  createCompany,
  createRole,
  interview,
  moderate,
  submit,
} from './fixtures';
import { createTestApp, PASSWORD, type TestApp } from './test-app';

const TITLE = '測試獨家職稱';
const CITY = '測試市';

describe('匿名補強（e2e）', () => {
  let t: TestApp;
  let moderator: string;
  const authors: string[] = [];

  const signupVerified = async (name: string): Promise<string> => {
    const { accessToken, user } = await t.signup(name);
    await t.verifyEmail(user.id);
    return accessToken;
  };
  const list = async (query = '') =>
    (
      await t
        .send('get', `/interviews?limit=50&${encodeURI(query)}`)
        .expect(200)
    ).body as Paginated<InterviewListItem>;
  const publish = async (
    companyId: number,
    author: number,
    interviewMonth: string,
    publishedAt = '2025-03-10T00:00:00Z',
  ): Promise<MySubmission> => {
    const submission = await submit(t, authors[author], {
      companyId,
      jobTitle: TITLE,
      city: CITY,
      interview: interview({ interviewMonth }),
    });
    await moderate(t, moderator, submission.id, 'APPROVE');
    await t.db.query(
      `UPDATE submissions SET "publishedAt" = $2 WHERE id = $1`,
      [submission.id, publishedAt],
    );
    return submission;
  };
  const visible = ({
    jobTitle,
    city,
    interviewPeriod,
    publishedPeriod,
  }: InterviewListItem) => [jobTitle, city, interviewPeriod, publishedPeriod];
  const publicIdOf = async (id: number) =>
    (
      await t.db.query<[{ publicId: string }]>(
        `SELECT "publicId" FROM interview_reports WHERE "submissionId" = $1`,
        [id],
      )
    )[0].publicId;

  beforeAll(async () => {
    t = await createTestApp();
    await createRole(t);
    moderator = (await t.signupModerator('moderator')).accessToken;
    for (let i = 0; i < 4; i++) {
      authors.push(await signupVerified(`author${i}`));
    }
  });
  beforeEach(() => t.db.query('DELETE FROM submissions'));
  afterAll(() => t.app.close());

  it('第三位作者公開後才顯示職稱、城市與月份，減為兩位時重新隱藏', async () => {
    const companyId = await createCompany(t, '測試門檻公司');
    await publish(companyId, 0, '2025-06', '2025-06-30T15:59:00Z');
    // 台灣時間 7 月 1 日，算下半年
    await publish(companyId, 1, '2025-07', '2025-06-30T16:00:00Z');
    // 同一位作者再投一篇，仍是兩位作者
    await publish(companyId, 1, '2024-12');
    const hidden = [
      [null, null, '2025-H1', '2025-H1'],
      [null, null, '2025-H2', '2025-H2'],
      [null, null, '2024-H2', '2025-H1'],
    ];
    const state = async () => (await list()).data.map(visible);
    expect((await state()).sort()).toEqual(hidden.sort());

    // 待審與已退回的作者不算
    const pending = await submit(t, authors[2], {
      companyId,
      jobTitle: TITLE,
      interview: interview(),
    });
    expect((await state()).sort()).toEqual(hidden.sort());
    await moderate(t, moderator, pending.id, 'REJECT', '退回');
    expect((await state()).sort()).toEqual(hidden.sort());

    const third = await publish(companyId, 2, '2025-02');
    expect((await state()).sort()).toEqual(
      [
        [TITLE, CITY, '2025-06', '2025-06'],
        [TITLE, CITY, '2025-07', '2025-07'],
        [TITLE, CITY, '2024-12', '2025-03'],
        [TITLE, CITY, '2025-02', '2025-03'],
      ].sort(),
    );

    await moderate(t, moderator, third.id, 'HIDE', '下架');
    expect((await state()).sort()).toEqual(hidden.sort());
    await moderate(t, moderator, third.id, 'RESTORE');
    expect((await state()).flat()).not.toContain(null);
    await t
      .send('delete', `/me/submissions/${third.id}`, { token: authors[2] })
      .expect(204);
    expect((await state()).sort()).toEqual(hidden.sort());
  });

  it('別家公司與只有薪資的作者不會湊成三位', async () => {
    const companyId = await createCompany(t, '測試甲公司');
    const other = await createCompany(t, '測試乙公司');
    await publish(companyId, 0, '2025-06');
    await publish(companyId, 1, '2025-06');
    await publish(other, 2, '2025-06');
    const salaryOnly = await submit(t, authors[3], {
      companyId,
      salary: {
        kind: 'CURRENT',
        year: 2025,
        baseMonthly: 50_000,
        guaranteedBonusMonths: 0,
        holidayBonusAnnual: 0,
        variableBonusAnnual: 0,
        stockAnnual: 0,
        yearsExperience: 1,
      },
    });
    await moderate(t, moderator, salaryOnly.id, 'APPROVE');
    for (const item of (await list()).data) {
      expect(visible(item).slice(0, 2)).toEqual([null, null]);
    }
  });

  it('Email 沒驗證或同一個信箱的帳號，不會湊成三位，心得照常公開', async () => {
    const companyId = await createCompany(t, '測試信箱公司');
    await publish(companyId, 0, '2025-06');
    await publish(companyId, 1, '2025-06');
    const { accessToken: unverified, user } = await t.signup('unverified');
    for (const token of [unverified, await signupVerified('author0+again')]) {
      authors.push(token);
      await publish(companyId, authors.length - 1, '2025-06');
    }
    const titles = async () =>
      (await list()).data.map(({ jobTitle }) => jobTitle);
    expect(await titles()).toEqual(Array(4).fill(null));
    await t.verifyEmail(user.id);
    expect(await titles()).toEqual(Array(4).fill(TITLE));
  });

  it('單篇頁面對所有人都一樣隱藏，包括作者與審核員', async () => {
    const companyId = await createCompany(t, '測試單篇公司');
    const { id } = await publish(companyId, 0, '2025-06');
    const path = `/interviews/${await publicIdOf(id)}`;
    for (const token of [undefined, authors[0], moderator]) {
      const res = await t.send('get', path, { token }).expect(200);
      expect(visible(res.body as InterviewDetail)).toEqual([
        null,
        null,
        '2025-H1',
        '2025-H1',
      ]);
      for (const secret of [TITLE, CITY, '2025-06', '2025-03']) {
        expect(res.text).not.toContain(secret);
      }
    }
    // 本人與審核台看得到完整內容
    for (const [as, url] of [
      [authors[0], '/me/submissions'],
      [moderator, '/admin/submissions'],
    ]) {
      const { text } = await t.send('get', url, { token: as }).expect(200);
      expect(text).toContain(TITLE);
      expect(text).toContain('2025-06');
    }
  });

  it('關鍵字試不出被隱藏的職稱，公開後才比對', async () => {
    const companyId = await createCompany(t, '測試搜尋公司');
    await publish(companyId, 0, '2025-06');
    await publish(companyId, 1, '2025-06');
    for (const q of [TITLE, '獨家', '獨']) {
      expect((await list(`q=${q}`)).meta.total).toBe(0);
      expect((await list(`q=${q}&companyId=${companyId}`)).data).toEqual([]);
    }
    expect((await list('q=測試搜尋')).meta.total).toBe(2);
    await publish(companyId, 2, '2025-06');
    expect((await list('q=獨家')).meta.total).toBe(3);
  });

  it('清單依看得到的期間排序，順序不透露實際月份', async () => {
    const hidden = await createCompany(t, '測試隱藏公司');
    const precise = await createCompany(t, '測試精確公司');
    // publicId 的順序刻意與實際月份相反
    const uuid = (n: number) => `00000000-0000-4000-8000-00000000000${n}`;
    const rows: Array<[number, number, string, number]> = [
      [hidden, 0, '2025-01', 1],
      [hidden, 1, '2025-05', 5],
      [hidden, 1, '2025-08', 9],
      [precise, 0, '2025-06', 3],
      [precise, 1, '2025-05', 0],
      [precise, 2, '2025-12', 8],
    ];
    for (const [companyId, author, month, n] of rows) {
      const { id } = await publish(
        companyId,
        author,
        '2025-01',
        `${month}-15T00:00:00Z`,
      );
      await t.db.query(
        `UPDATE interview_reports SET "publicId" = $2 WHERE "submissionId" = $1`,
        [id, uuid(n)],
      );
    }
    const { data } = await list();
    expect(
      data.map(({ publicId, publishedPeriod }) => [
        publicId.at(-1),
        publishedPeriod,
      ]),
    ).toEqual([
      ['8', '2025-12'],
      ['9', '2025-H2'],
      ['1', '2025-H1'],
      ['3', '2025-06'],
      ['5', '2025-H1'],
      ['0', '2025-05'],
    ]);
  });

  it('第三位作者刪除帳號後重新隱藏', async () => {
    const companyId = await createCompany(t, '測試離開公司');
    const leaving = await signupVerified('leaving');
    authors.push(leaving);
    for (const author of [0, 1, authors.length - 1]) {
      await publish(companyId, author, '2025-06');
    }
    expect((await list()).data.map(({ jobTitle }) => jobTitle)).toEqual(
      Array(3).fill(TITLE),
    );
    await t
      .send('delete', '/me', { token: leaving })
      .send({ password: PASSWORD })
      .expect(204);
    expect((await list()).data.map(({ jobTitle }) => jobTitle)).toEqual([
      null,
      null,
    ]);
  });
});
