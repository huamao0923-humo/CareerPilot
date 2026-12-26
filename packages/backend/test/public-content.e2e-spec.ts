import type {
  CompanyDetail,
  CompanySalaryList,
  InterviewDetail,
  InterviewListItem,
  MySubmission,
  Paginated,
  RoleDetail,
} from '@careerpilot/shared';
import {
  createCompany,
  createRole,
  interview,
  moderate,
  PROCESS,
  revealSalaries,
  ROLE_SLUG,
  salary,
  submit,
} from './fixtures';
import { createTestApp, type TestApp } from './test-app';

interface Author {
  id: number;
  email: string;
  nickname: string;
  token: string;
}

describe('公開內容（e2e）', () => {
  let t: TestApp;
  let moderator: string;
  let companyId: number;
  const authors: Author[] = [];
  const submissions: MySubmission[] = [];

  const get = async <T>(path: string, token?: string): Promise<T> =>
    (await t.send('get', path, { token }).expect(200)).body as T;
  const salaries = () =>
    get<CompanySalaryList>(`/companies/${companyId}/salaries`);
  const interviews = (query = '') =>
    get<Paginated<InterviewListItem>>(`/interviews?${query}`);
  const publicIds = async (id: number) => {
    const [row] = await t.db.query<
      [{ submission: string; interview: string; salary: string }]
    >(
      `SELECT s."publicId" AS submission, i."publicId" AS interview, r."publicId" AS salary
       FROM submissions s
       LEFT JOIN interview_reports i ON i."submissionId" = s.id
       LEFT JOIN salary_reports r ON r."submissionId" = s.id
       WHERE s.id = $1`,
      [id],
    );
    return row;
  };

  beforeAll(async () => {
    t = await createTestApp();
    // 讓內部 id 成為容易辨識的大數字，才能在回應中搜尋
    await t.db.query(`SELECT setval('users_id_seq', 876543210),
                             setval('submissions_id_seq', 765432109),
                             setval('interview_reports_id_seq', 654321098),
                             setval('salary_reports_id_seq', 543210987)`);
    await createRole(t);
    companyId = await createCompany(t, '測試甲公司');
    moderator = (await t.signupModerator('moderator')).accessToken;

    for (let i = 0; i < 5; i++) {
      const { accessToken, user } = await t.signup(`author${i}`);
      await t.verifyEmail(user.id);
      authors.push({ ...user, token: accessToken });
      submissions.push(
        await submit(t, accessToken, {
          companyId,
          city: '測試市',
          interview: interview({ questions: ['QUESTION一', 'QUESTION二'] }),
          salary: salary({
            baseMonthly: 50_123 + i * 10_000,
            guaranteedBonusMonths: 1,
            holidayBonusAnnual: 6_789,
            variableBonusAnnual: 54_321,
            stockAnnual: 12_345,
            yearsExperience: i * 3,
          }),
        }),
      );
    }
  }, 60_000);
  afterAll(() => t.app.close());

  it('未審核的內容不公開', async () => {
    const { interview: publicId } = await publicIds(submissions[0].id);
    expect((await interviews()).data).toEqual([]);
    // 作者與審核員也不能從公開網址看未公開的內容
    for (const token of [undefined, authors[0].token, moderator]) {
      await t.send('get', `/interviews/${publicId}`, { token }).expect(404);
    }
    await t.send('get', '/interviews/not-a-uuid').expect(404);
  });

  describe('門檻', () => {
    const publish = async (index: number) => {
      await moderate(t, moderator, submissions[index].id, 'APPROVE');
      await revealSalaries(t);
    };

    it('兩位作者：公司與職務都沒有數字，列表為空', async () => {
      await publish(0);
      await publish(1);
      // 同一位作者再投一篇也不增加人數
      const { id } = await submit(t, authors[1].token, {
        companyId,
        salary: salary({ baseMonthly: 777_777, year: 2024 }),
      });
      await moderate(t, moderator, id, 'APPROVE');

      expect(await salaries()).toEqual({
        contributors: null,
        required: 3,
        data: [],
      });
      for (const path of [`/companies/${companyId}`, `/roles/${ROLE_SLUG}`]) {
        const { salaryStats } = await get<CompanyDetail | RoleDetail>(path);
        expect(salaryStats).toEqual({
          contributors: null,
          required: 3,
          medianTotalAnnual: null,
          p25TotalAnnual: null,
          p75TotalAnnual: null,
          medianGuaranteedAnnual: null,
          medianBaseMonthly: null,
        });
      }
      await t
        .send('delete', `/me/submissions/${id}`, { token: authors[1].token })
        .expect(204);
    });

    it('查詢參數無法繞過門檻', async () => {
      for (const query of ['kind=CURRENT', 'role=test-role', 'required=1']) {
        const { body } = await t
          .send('get', `/companies/${companyId}/salaries?${query}`)
          .expect(200);
        expect((body as CompanySalaryList).data).toEqual([]);
      }
    });

    it('三位作者：列出區間與較粗的約數，沒有四分位數', async () => {
      await publish(2);
      const list = await salaries();
      expect(list.contributors).toBe(3);
      expect(list.data).toHaveLength(3);
      // 總年薪：725,054、855,054、985,054
      expect(
        list.data
          .map(({ totalAnnualBand, yearsBand }) => [
            totalAnnualBand.min,
            totalAnnualBand.max,
            yearsBand,
          ])
          .sort(),
      ).toEqual([
        [700_000, 800_000, '0-1'],
        [800_000, 900_000, '3-5'],
        [900_000, 1_000_000, '5-10'],
      ]);
      expect(Object.keys(list.data[0]).sort()).toEqual([
        'disputed',
        'kind',
        'overtime',
        'publicId',
        'role',
        'totalAnnualBand',
        'year',
        'yearsBand',
      ]);
      const { salaryStats } = await get<CompanyDetail>(
        `/companies/${companyId}`,
      );
      expect(salaryStats).toEqual({
        contributors: 3,
        required: 3,
        medianTotalAnnual: 900_000,
        p25TotalAnnual: null,
        p75TotalAnnual: null,
        medianGuaranteedAnnual: 800_000,
        medianBaseMonthly: 60_000,
      });
    });

    it('四位作者仍沒有四分位數，五位才有', async () => {
      const stats = async () =>
        (await get<RoleDetail>(`/roles/${ROLE_SLUG}`)).salaryStats;
      await publish(3);
      expect(await stats()).toMatchObject({
        contributors: 4,
        p25TotalAnnual: null,
        p75TotalAnnual: null,
      });
      await publish(4);
      expect(await stats()).toMatchObject({
        contributors: 5,
        medianTotalAnnual: 990_000,
        p25TotalAnnual: 860_000,
        p75TotalAnnual: 1_120_000,
      });
    });

    it('下架後人數不足，數字與列表立即消失', async () => {
      for (const { id } of submissions.slice(2)) {
        await moderate(t, moderator, id, 'HIDE', '測試下架');
      }
      expect(await salaries()).toEqual({
        contributors: null,
        required: 3,
        data: [],
      });
      for (const { id } of submissions.slice(2)) {
        await moderate(t, moderator, id, 'RESTORE');
      }
      await revealSalaries(t);
      expect((await salaries()).contributors).toBe(5);
    });
  });

  describe('解鎖', () => {
    let publicId: string;
    const detail = (token?: string) =>
      get<InterviewDetail>(`/interviews/${publicId}`, token);

    beforeAll(async () => {
      ({ interview: publicId } = await publicIds(submissions[0].id));
    });

    it('未解鎖只有前 60 字與題目數', async () => {
      const { accessToken: reader } = await t.signup('reader');
      for (const token of [undefined, reader, 'invalid-token']) {
        const body = await detail(token);
        expect(body).toEqual({
          publicId,
          company: { id: companyId, name: '測試甲公司' },
          role: { slug: ROLE_SLUG, name: '測試職務 test-role' },
          jobTitle: '測試職稱',
          city: '測試市',
          interviewPeriod: '2025-06',
          result: 'OFFER',
          difficulty: 3,
          preview: PROCESS.slice(0, 60),
          questionCount: 2,
          disputed: false,
          publishedPeriod: expect.stringMatching(/^\d{4}-\d{2}$/) as string,
          locked: true,
          rounds: 2,
          process: null,
          questions: null,
          advice: null,
        });
        expect(JSON.stringify(body)).not.toMatch(/SECRET|QUESTION|虛構建議/);
      }
    });

    it('有效期限內、作者本人與審核員看得到全文，期限過後重新鎖上', async () => {
      const { accessToken: reader, user } = await t.signup('unlocked');
      const setAccess = (interval: string) =>
        t.db.query(
          `UPDATE users SET "accessUntil" = now() + $2::interval WHERE id = $1`,
          [user.id, interval],
        );
      await setAccess('1 hour');
      // 作者自己的期限歸零，確認是因為作者身分才看得到
      await t.db.query(`UPDATE users SET "accessUntil" = NULL WHERE id = $1`, [
        authors[0].id,
      ]);
      for (const token of [reader, authors[0].token, moderator]) {
        expect(await detail(token)).toMatchObject({
          locked: false,
          process: PROCESS,
          questions: ['QUESTION一', 'QUESTION二'],
          advice: '虛構建議',
        });
      }
      await setAccess('-1 second');
      expect(await detail(reader)).toMatchObject({
        locked: true,
        process: null,
      });
    });

    it('免費開放期間，沒登入也看得到全文；到期後恢復鎖定', async () => {
      try {
        process.env.OPEN_ACCESS_UNTIL = '2999-12-31';
        expect(await detail()).toMatchObject({
          locked: false,
          process: PROCESS,
        });
        process.env.OPEN_ACCESS_UNTIL = '2020-01-01';
        expect(await detail()).toMatchObject({ locked: true, process: null });
      } finally {
        process.env.OPEN_ACCESS_UNTIL = '';
      }
    });

    it('搜尋不會比對未解鎖的內容', async () => {
      const total = async (q: string) =>
        (await interviews(`q=${encodeURIComponent(q)}`)).meta.total;
      expect(await total('SECRET')).toBe(0);
      expect(await total('QUESTION')).toBe(0);
      expect(await total('虛構建議')).toBe(0);
      expect(await total('測試甲')).toBe(5);
      expect(await total('%')).toBe(0);
    });
  });

  it('列表可依公司、職務與結果篩選並分頁', async () => {
    const total = async (query: string) => (await interviews(query)).meta.total;
    expect(await total(`companyId=${companyId}`)).toBe(5);
    expect(await total('companyId=1999999999')).toBe(0);
    expect(await total(`role=${ROLE_SLUG}&result=OFFER`)).toBe(5);
    expect(await total('result=REJECTED')).toBe(0);
    await t.send('get', '/interviews?result=NOPE').expect(400);
    await t.send('get', '/interviews?limit=51').expect(400);

    const pages = await Promise.all(
      [1, 2, 3].map((page) => interviews(`limit=2&page=${page}`)),
    );
    expect(pages[0].meta).toEqual({ total: 5, page: 1, limit: 2, lastPage: 3 });
    const ids = pages.flatMap(({ data }) =>
      data.map(({ publicId }) => publicId),
    );
    expect(new Set(ids).size).toBe(5);
    // 同月份內依亂數 id 排序，而不是公開順序
    expect(ids).toEqual([...ids].sort());
  });

  it('公開月份以台灣時間計算', async () => {
    const { id } = await submit(t, authors[0].token, {
      companyId,
      interview: interview({ result: 'WAITING' }),
    });
    await moderate(t, moderator, id, 'APPROVE');
    await t.db.query(
      `UPDATE submissions SET "publishedAt" = '2025-06-30T16:30:00Z' WHERE id = $1`,
      [id],
    );
    const { data } = await interviews('result=WAITING');
    expect(data.map(({ publishedPeriod }) => publishedPeriod)).toEqual([
      '2025-07',
    ]);
    await t
      .send('delete', `/me/submissions/${id}`, { token: authors[0].token })
      .expect(204);
  });

  describe('隱私', () => {
    it('公開回應不含作者身分、內部 id、原始薪資或精確時間', async () => {
      const paths = [
        '/companies?q=' + encodeURIComponent('測試甲'),
        '/companies/search?q=' + encodeURIComponent('測試甲'),
        '/companies/industries',
        `/companies/${companyId}`,
        `/companies/${companyId}/salaries`,
        '/roles',
        `/roles/${ROLE_SLUG}`,
        '/stats/overview',
        '/interviews',
      ];
      for (const { id } of submissions) {
        paths.push(`/interviews/${(await publicIds(id)).interview}`);
      }
      const { accessToken: reader, user } = await t.signup('privacy-reader');
      await t.db.query(
        `UPDATE users SET "accessUntil" = now() + interval '1 day' WHERE id = $1`,
        [user.id],
      );

      const forbidden = (
        await Promise.all(
          submissions.map(async ({ id, salary }, i) => [
            authors[i].email,
            authors[i].nickname,
            authors[i].id,
            id,
            (await publicIds(id)).submission,
            salary!.baseMonthly,
            salary!.guaranteedAnnual,
            salary!.totalAnnual,
            salary!.holidayBonusAnnual,
            salary!.variableBonusAnnual,
            salary!.stockAnnual,
          ]),
        )
      )
        .flat()
        .map(String);
      forbidden.push('6543210', '5432109');

      for (const path of paths) {
        for (const token of [undefined, reader]) {
          const { text } = await t.send('get', path, { token }).expect(200);
          for (const value of forbidden) expect(text).not.toContain(value);
          expect(text).not.toMatch(/\d{4}-\d{2}-\d{2}|userId|author/i);
        }
      }
    });

    it('同一篇投稿的面試與薪資無法互相對照', async () => {
      const interviewText = JSON.stringify(await interviews());
      const salaryList = await salaries();
      const salaryText = JSON.stringify(salaryList);
      for (const { id } of submissions) {
        const ids = await publicIds(id);
        expect(interviewText).toContain(ids.interview);
        expect(interviewText).not.toContain(ids.salary);
        expect(salaryText).toContain(ids.salary);
        expect(salaryText).not.toContain(ids.interview);
        await t.send('get', `/interviews/${ids.salary}`).expect(404);
      }
      const order = salaryList.data.map(({ publicId }) => publicId);
      expect(order).toEqual([...order].sort());
    });

    it('同時含面試的薪資延後 1–7 天才公開，恢復時也一樣；只有薪資則立即公開', async () => {
      const before = await salaries();
      const { id } = await submit(t, authors[0].token, {
        companyId,
        interview: interview({ result: 'DECLINED' }),
        salary: salary(),
      });
      const { salary: publicId } = await publicIds(id);
      const report = () =>
        t.send('post', '/reports').send({
          targetType: 'SALARY',
          publicId,
          reason: 'OTHER',
          detail: '這是測試用的檢舉說明文字',
        });
      const delayDays = async () => {
        const [{ days }] = await t.db.query<[{ days: number }]>(
          `SELECT extract(epoch FROM "visibleFrom" - now())::float8 / 86400 AS days
           FROM salary_reports WHERE "submissionId" = $1`,
          [id],
        );
        return days;
      };
      const expectDelayed = async () => {
        expect((await interviews('result=DECLINED')).meta.total).toBe(1);
        expect(await salaries()).toEqual(before);
        await report().expect(404);
        expect(await delayDays()).toBeGreaterThan(0.99);
        expect(await delayDays()).toBeLessThanOrEqual(7);
      };

      await moderate(t, moderator, id, 'APPROVE');
      await expectDelayed();
      await revealSalaries(t);
      expect((await salaries()).data).toHaveLength(before.data.length + 1);
      await moderate(t, moderator, id, 'HIDE', '測試下架');
      await moderate(t, moderator, id, 'RESTORE');
      await expectDelayed();

      const { id: salaryOnly } = await submit(t, authors[0].token, {
        companyId,
        salary: salary(),
      });
      await moderate(t, moderator, salaryOnly, 'APPROVE');
      expect((await salaries()).data).toHaveLength(before.data.length + 1);
      for (const each of [id, salaryOnly]) {
        await t
          .send('delete', `/me/submissions/${each}`, {
            token: authors[0].token,
          })
          .expect(204);
      }
    });

    it('爭議標註不會同時出現在同一篇投稿的兩邊', async () => {
      const combined = submissions[0].id;
      const { id: salaryOnly } = await submit(t, authors[0].token, {
        companyId,
        salary: salary(),
      });
      await moderate(t, moderator, salaryOnly, 'APPROVE');
      for (const id of [combined, salaryOnly]) {
        await moderate(t, moderator, id, 'MARK_DISPUTED', '測試爭議');
      }
      const disputed = (
        items: Array<{ publicId: string; disputed: boolean }>,
      ) =>
        items.filter((item) => item.disputed).map(({ publicId }) => publicId);
      expect(disputed((await interviews()).data)).toEqual([
        (await publicIds(combined)).interview,
      ]);
      expect(disputed((await salaries()).data)).toEqual([
        (await publicIds(salaryOnly)).salary,
      ]);
    });
  });
});
