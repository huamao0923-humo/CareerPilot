import type { MySubmission, RegisteredCompanyItem } from '@careerpilot/shared';
import { importRegister } from '../src/registry/import-register';
import {
  createCompany,
  createRole,
  interview,
  moderate,
  ROLE_SLUG,
  salary,
  submit,
} from './fixtures';
import { createTestApp, PASSWORD, type TestApp } from './test-app';

describe('投稿（e2e）', () => {
  let t: TestApp;
  let companyId: number;
  let token: string;
  let otherToken: string;
  let moderator: string;

  const pendingCompanies = async () =>
    (
      await t.db.query<Array<{ name: string }>>(
        `SELECT name FROM companies WHERE status = 'PENDING' ORDER BY id`,
      )
    ).map(({ name }) => name);
  const mine = async (as: string) =>
    (await t.send('get', '/me/submissions', { token: as }).expect(200))
      .body as MySubmission[];

  beforeAll(async () => {
    t = await createTestApp();
    await createRole(t);
    companyId = await createCompany(t, '測試甲公司');
    token = (await t.signup('author')).accessToken;
    otherToken = (await t.signup('other')).accessToken;
    moderator = (await t.signupModerator('moderator')).accessToken;
  });
  afterAll(() => t.app.close());

  it('需登入才能投稿與查看自己的投稿', async () => {
    await t
      .send('post', '/submissions')
      .send({
        companyId,
        roleSlug: ROLE_SLUG,
        jobTitle: '測試',
        salary: salary(),
      })
      .expect(401);
    await t.send('get', '/me/submissions').expect(401);
    await t.send('delete', '/me/submissions/1').expect(401);
    await t.send('post', '/me/submissions/1/confirm').expect(401);
  });

  it('年薪由後端計算，回傳合約欄位', async () => {
    const body = await submit(t, token, {
      companyId,
      jobTitle: ' 測試工程師 ',
      city: '',
      interview: interview(),
      salary: salary({ baseMonthly: 41_234, guaranteedBonusMonths: 1.5 }),
    });
    expect(body).toEqual({
      id: expect.any(Number) as number,
      company: { id: companyId, name: '測試甲公司' },
      role: { slug: ROLE_SLUG, name: '測試職務 test-role' },
      jobTitle: '測試工程師',
      status: 'PENDING',
      disputed: false,
      hasInterview: true,
      hasSalary: true,
      needsConfirmation: false,
      moderationNote: null,
      createdAt: expect.any(String) as string,
      interview: interview(),
      salary: {
        ...salary({ baseMonthly: 41_234, guaranteedBonusMonths: 1.5 }),
        guaranteedAnnual: 556_659,
        totalAnnual: 612_659,
      },
    });
    expect(await mine(token)).toEqual([body]);
    expect(await mine(otherToken)).toEqual([]);
  });

  const thisMonth = new Date(Date.now() + 8 * 3_600_000)
    .toISOString()
    .slice(0, 7);
  const thisYear = Number(thisMonth.slice(0, 4));
  const nextMonth = thisMonth.endsWith('12')
    ? `${thisYear + 1}-01`
    : `${thisYear}-${String(Number(thisMonth.slice(5)) + 1).padStart(2, '0')}`;

  it('接受邊界值', async () => {
    const { id } = await submit(t, token, {
      companyId,
      interview: interview({
        interviewMonth: thisMonth,
        process: '字'.repeat(5000),
        questions: Array<string>(10).fill('題'.repeat(300)),
        advice: '字'.repeat(1000),
      }),
      salary: salary({
        year: thisYear,
        baseMonthly: 2_000_000,
        guaranteedBonusMonths: 24,
        holidayBonusAnnual: 50_000_000,
        variableBonusAnnual: 50_000_000,
        stockAnnual: 50_000_000,
        yearsExperience: 60,
      }),
    });
    await t.send('delete', `/me/submissions/${id}`, { token }).expect(204);
  });

  it.each<[string, object]>([
    ['沒有公司', { companyId: undefined }],
    ['同時指定既有與新公司', { newCompanyName: '測試新公司' }],
    ['公司不存在', { companyId: 2_000_000_000 }],
    ['新公司名稱過短', { companyId: undefined, newCompanyName: '甲' }],
    ['職務不存在', { roleSlug: 'no-such-role' }],
    ['職稱空白', { jobTitle: '  ' }],
    ['面試與薪資都沒有', { interview: undefined, salary: undefined }],
    ['面試不是物件', { interview: [] }],
    ['多餘欄位', { status: 'PUBLISHED' }],
    ['自行指定年薪', { salary: { ...salary(), totalAnnual: 1 } }],
    ['未來的面試月份', { interview: interview({ interviewMonth: nextMonth }) }],
    ['不存在的月份', { interview: interview({ interviewMonth: '2025-13' }) }],
    ['難度超出範圍', { interview: interview({ difficulty: 6 }) }],
    ['面試過程過短', { interview: interview({ process: '字'.repeat(49) }) }],
    ['面試過程過長', { interview: interview({ process: '字'.repeat(5001) }) }],
    [
      '以變體選擇符規避字數上限',
      { interview: interview({ process: '字\uFE0F'.repeat(3000) }) },
    ],
    [
      '考題超過 10 題',
      { interview: interview({ questions: Array<string>(11).fill('考題') }) },
    ],
    ['考題過短', { interview: interview({ questions: ['題'] }) }],
    ['考題不是陣列', { interview: interview({ questions: '考題' }) }],
    ['未來的薪資年度', { salary: salary({ year: thisYear + 1 }) }],
    ['五位數年度', { salary: salary({ year: 20_250 }) }],
    ['月底薪過低', { salary: salary({ baseMonthly: 9_999 }) }],
    ['月底薪過高', { salary: salary({ baseMonthly: 2_000_001 }) }],
    ['月底薪有小數', { salary: salary({ baseMonthly: 50_000.5 }) }],
    ['保障月數兩位小數', { salary: salary({ guaranteedBonusMonths: 1.25 }) }],
    ['保障月數過高', { salary: salary({ guaranteedBonusMonths: 24.1 }) }],
    ['獎金為負數', { salary: salary({ variableBonusAnnual: -1 }) }],
    ['股票過高', { salary: salary({ stockAnnual: 50_000_001 }) }],
    ['金額為字串', { salary: salary({ stockAnnual: '0' }) }],
  ])('拒絕：%s', async (_name, override) => {
    const { body } = await t
      .send('post', '/submissions', { token })
      .send({
        companyId,
        roleSlug: ROLE_SLUG,
        jobTitle: '測試職稱',
        salary: salary(),
        ...override,
      })
      .expect(400);
    expect(body).toEqual({
      statusCode: 400,
      message: expect.any(Array) as string[],
    });
  });

  it('只能刪除自己的投稿', async () => {
    const { id } = await submit(t, token, { companyId, salary: salary() });
    const asOther = await t
      .send('delete', `/me/submissions/${id}`, { token: otherToken })
      .expect(404);
    const missing = await t
      .send('delete', '/me/submissions/2000000000', { token: otherToken })
      .expect(404);
    expect(asOther.body).toEqual(missing.body);
    // 審核員也不能用這個端點刪除別人的投稿
    await t
      .send('delete', `/me/submissions/${id}`, { token: moderator })
      .expect(404);
    expect((await mine(token)).map((item) => item.id)).toContain(id);

    await t.send('delete', `/me/submissions/${id}`, { token }).expect(204);
    expect((await mine(token)).map((item) => item.id)).not.toContain(id);
  });

  describe('新公司', () => {
    it('同名公司不會重複建立，同時投稿也一樣', async () => {
      const existing = await submit(t, token, {
        newCompanyName: '測試甲公司',
        salary: salary(),
      });
      expect(existing.company.id).toBe(companyId);

      const created = await Promise.all(
        [token, otherToken, token].map((as) =>
          submit(t, as, { newCompanyName: '測試台新公司', salary: salary() }),
        ),
      );
      const variant = await submit(t, otherToken, {
        newCompanyName: '測試臺新公司',
        salary: salary(),
      });
      expect(
        new Set([...created, variant].map(({ company }) => company.id)).size,
      ).toBe(1);
      expect(await pendingCompanies()).toEqual(['測試台新公司']);
    });

    it('以簡稱或股票代號投稿時，沿用已收錄的上市櫃公司', async () => {
      const [{ id }] = await t.db.query<[{ id: number }]>(
        `INSERT INTO companies (name, "shortName", "stockCode", status)
         VALUES ('測試臺積股份有限公司', '測試臺積', '9901', 'ACTIVE') RETURNING id`,
      );
      for (const newCompanyName of ['測試台積', '9901']) {
        const { company } = await submit(t, otherToken, {
          newCompanyName,
          salary: salary(),
        });
        expect(company.id).toBe(id);
      }
    });

    it('待審公司不公開，也不能用 id 投稿；首次通過後才公開', async () => {
      const { id, company } = await submit(t, token, {
        newCompanyName: '測試待審公司',
        interview: interview(),
        salary: salary(),
      });
      const search = async () =>
        (
          await t
            .send(
              'get',
              `/companies/search?q=${encodeURIComponent('測試待審')}`,
            )
            .expect(200)
        ).body as unknown[];
      await t.send('get', `/companies/${company.id}`).expect(404);
      await t.send('get', `/companies/${company.id}/salaries`).expect(404);
      expect(await search()).toEqual([]);
      await t
        .send('post', '/submissions', { token: otherToken })
        .send({
          companyId: company.id,
          roleSlug: ROLE_SLUG,
          jobTitle: '測試',
          salary: salary(),
        })
        .expect(400);

      const approved = await moderate(t, moderator, id, 'APPROVE');
      expect(approved.isNewCompany).toBe(false);
      await t.send('get', `/companies/${company.id}`).expect(200);
      expect(await search()).toHaveLength(1);
    });

    it('最後一篇投稿或帳號刪除後，移除待審公司', async () => {
      const { accessToken: leaving } = await t.signup('leaving');
      const { id } = await submit(t, leaving, {
        newCompanyName: '測試待刪公司一',
        salary: salary(),
      });
      await submit(t, leaving, {
        newCompanyName: '測試待刪公司二',
        salary: salary(),
      });
      expect(await pendingCompanies()).toEqual([
        '測試台新公司',
        '測試待刪公司一',
        '測試待刪公司二',
      ]);
      await t
        .send('delete', `/me/submissions/${id}`, { token: leaving })
        .expect(204);
      expect(await pendingCompanies()).toEqual([
        '測試台新公司',
        '測試待刪公司二',
      ]);
      await t
        .send('delete', '/me', { token: leaving })
        .send({ password: PASSWORD })
        .expect(204);
      expect(await pendingCompanies()).toEqual(['測試台新公司']);
    });
  });

  it('投稿限流比全站嚴格', async () => {
    const attempt = () =>
      t.send('post', '/submissions', { token, ip: '203.0.113.9' }).send({});
    for (let i = 0; i < 10; i++) await attempt().expect(400);
    await attempt().expect(429);
  });

  describe('財政部登記的公司', () => {
    const load = (lines: string[]) =>
      t.db.transaction((manager) => importRegister(manager, lines, 1));
    const search = async (q: string) =>
      (
        (
          await t
            .send('get', `/companies/register?q=${encodeURIComponent(q)}`)
            .expect(200)
        ).body as RegisteredCompanyItem[]
      ).map(({ name }) => name);

    beforeAll(() =>
      load([
        '20000001\t台灣登記甲股份有限公司\t食品工業\t1000000',
        '20000002\t美商登記乙有限公司\t\t',
        '20000003\t登記同名有限公司\t食品工業\t100',
        '20000004\t登記同名有限公司\t食品工業\t200',
      ]),
    );

    it('可以省略「台灣」與國別搜尋，萬用字元不生效', async () => {
      expect(await search('登記甲')).toEqual(['台灣登記甲股份有限公司']);
      expect(await search('臺灣登記甲')).toEqual(['台灣登記甲股份有限公司']);
      expect(await search('登記乙')).toEqual(['美商登記乙有限公司']);
      expect(await search('登')).toEqual([]);
      expect(await search('%%')).toEqual([]);
    });

    it('以正式名稱新增時帶入統編與產業，公開後不再列在登記名單', async () => {
      const { company, id } = await submit(t, token, {
        newCompanyName: '臺灣登記甲股份有限公司',
        salary: salary(),
      });
      const [row] = await t.db.query<unknown[]>(
        `SELECT name, "taxId", industry, capital, status FROM companies WHERE id = $1`,
        [company.id],
      );
      expect(row).toEqual({
        name: '台灣登記甲股份有限公司',
        taxId: '20000001',
        industry: '食品工業',
        capital: '1000000',
        status: 'PENDING',
      });
      expect(await search('登記甲')).toHaveLength(1);
      await moderate(t, moderator, id, 'APPROVE');
      expect(await search('登記甲')).toEqual([]);
    });

    it('同名超過一家時不猜統編；站上名稱不同但統編相同時沿用', async () => {
      const same = await submit(t, token, {
        newCompanyName: '登記同名有限公司',
        salary: salary(),
      });
      const [{ id }] = await t.db.query<[{ id: number }]>(
        `INSERT INTO companies (name, "taxId", status)
         VALUES ('登記乙舊名有限公司', '20000002', 'ACTIVE') RETURNING id`,
      );
      const renamed = await submit(t, otherToken, {
        newCompanyName: '美商登記乙有限公司',
        salary: salary(),
      });
      expect(renamed.company.id).toBe(id);
      const rows = await t.db.query<unknown[]>(
        `SELECT "taxId" FROM companies WHERE id = $1`,
        [same.company.id],
      );
      expect(rows).toEqual([{ taxId: null }]);
    });

    it('重新匯入以新檔案為準；格式不對或筆數太少時整批不匯入', async () => {
      await expect(load(['2000\t壞資料\t\t'])).rejects.toThrow('看不懂');
      await expect(
        t.db.transaction((manager) => importRegister(manager, [])),
      ).rejects.toThrow('只有 0 家');
      expect(await search('登記同名')).toHaveLength(2);
      await load(['20000003\t登記改名有限公司\t\t100']);
      expect(await search('登記同名')).toEqual([]);
      expect(await search('登記改名')).toHaveLength(1);
    });
  });
});
