import type {
  CompanyDetail,
  CompanyListItem,
  Overview,
  Paginated,
  RoleDetail,
  RoleItem,
} from '@careerpilot/shared';
import {
  type OfficialData,
  saveOfficialData,
} from '../src/official-data/import';

import { JobRole } from '../src/roles/job-role.entity';
import { InterviewReport } from '../src/submissions/interview-report.entity';
import { SalaryReport } from '../src/submissions/salary-report.entity';
import { Submission } from '../src/submissions/submission.entity';
import { createTestApp, type TestApp } from './test-app';

const company = (stockCode: string, name: string, shortName: string) => ({
  stockCode,
  market: 'TWSE' as const,
  name,
  shortName,
  taxId: null,
  industry: '其他業',
  capital: 5_000_000_000,
  address: null,
  websiteUrl: null,
  status: 'ACTIVE' as const,
});
const salary = (
  stockCode: string,
  year: number,
  medianAnnual: number | null,
) => ({
  stockCode,
  year,
  averageAnnual: 800_000,
  medianAnnual,
  medianChangePct: medianAnnual && 2.05,
});
/** 每次產生新物件：TypeORM 寫入後會把 id 等欄位填回傳入的資料 */
const officialData = (): OfficialData => ({
  companies: [
    company('0001', '臺灣測試甲股份有限公司', '測試甲'),
    company('0002', '測試乙_100%股份有限公司', '測試乙'),
    company('0003', '測試丙股份有限公司', '測試丙'),
  ],
  salaries: [
    salary('0001', 2024, 650_000),
    salary('0001', 2025, 700_000),
    salary('0002', 2025, 900_000),
    salary('0003', 2025, null),
    salary('9999', 2025, 500_000),
  ],
  // 開放資料檔已有的公司與年度不採用；沒有對應公司的略過
  mopsSalaries: [salary('0002', 2025, 100_000), salary('9999', 2025, 100_000)],
  wages: [
    {
      code: 'C',
      industry: '製造業',
      monthlyRegular: 50_000,
      employees: 100,
      annual: 800_000,
    },
    {
      code: 'G',
      industry: '批發及零售業',
      monthlyRegular: 40_000,
      employees: 300,
      annual: 640_000,
    },
  ].map(({ code, ...wage }) => ({
    ...wage,
    year: 2025,
    industryCode: `${code}000000000`,
    occupation: '測試職類',
  })),
});

describe('公開資料（e2e）', () => {
  let t: TestApp;
  let companyId: number;
  let pendingId: number;
  let roleId: number;

  const get = async <T>(path: string, status = 200): Promise<T> =>
    (await t.send('get', path).expect(status)).body as T;

  /** 直接寫入資料庫：這裡只測統計，投稿流程由投稿模組的測試負責 */
  const submit = async (
    userId: number,
    totalAnnual: number,
    status: 'PUBLISHED' | 'PENDING' = 'PUBLISHED',
    year = 2025,
  ) => {
    const { id: submissionId } = await t.db.getRepository(Submission).save({
      userId,
      companyId,
      roleId,
      jobTitle: '測試職稱',
      status,
      publishedAt: status === 'PUBLISHED' ? new Date() : null,
    });
    await t.db.getRepository(SalaryReport).insert({
      submissionId,
      kind: 'CURRENT',
      year,
      baseMonthly: totalAnnual / 12,
      guaranteedBonusMonths: 0,
      holidayBonusAnnual: 0,
      variableBonusAnnual: 0,
      stockAnnual: 0,
      yearsExperience: 3,
      guaranteedAnnual: totalAnnual,
      totalAnnual,
      visibleFrom: new Date(),
    });
    await t.db.getRepository(InterviewReport).insert({
      submissionId,
      interviewMonth: '2025-06',
      result: 'OFFER',
      difficulty: 4,
      process: '這是只存在於測試資料庫的虛構面試流程。'.repeat(3),
    });
  };

  const counts = async () => {
    const [row] = await t.db.query<[Record<string, number>]>(
      `SELECT (SELECT count(*)::int FROM companies) AS companies,
              (SELECT count(*)::int FROM official_salaries) AS salaries,
              (SELECT count(*)::int FROM occupation_wages) AS wages`,
    );
    return row;
  };

  beforeAll(async () => {
    t = await createTestApp();
    const result = await t.db.transaction((manager) =>
      saveOfficialData(manager, officialData()),
    );
    expect(result).toEqual({ skippedSalaries: 1 });
    [{ id: companyId }] = await t.db.query<[{ id: number }]>(
      `SELECT id FROM companies WHERE "stockCode" = '0001'`,
    );
    [{ id: pendingId }] = await t.db.query<[{ id: number }]>(
      `INSERT INTO companies (name, industry) VALUES ('測試待審公司', '待審產業') RETURNING id`,
    );
    ({ id: roleId } = await t.db.getRepository(JobRole).save({
      slug: 'test-role',
      name: '測試職務',
      category: '測試',
      occupationName: '測試職類',
    }));
  });
  afterAll(() => t.app.close());

  it('重複匯入不會產生重複資料', async () => {
    const before = await counts();
    await t.db.transaction((manager) =>
      saveOfficialData(manager, officialData()),
    );
    expect(await counts()).toEqual(before);
    expect(before).toEqual({ companies: 4, salaries: 4, wages: 2 });
  });

  it('公司換股票代號時沿用原本的資料，不因統編重複而失敗', async () => {
    const data = (stockCode: string): OfficialData => ({
      companies: [
        { ...company(stockCode, '測試丁公司', '測試丁'), taxId: '12345678' },
      ],
      salaries: [],
      mopsSalaries: [],
      wages: [],
    });
    const find = () =>
      t.db.query<Array<{ id: number; stockCode: string }>>(
        `SELECT id, "stockCode" FROM companies WHERE "taxId" = '12345678'`,
      );
    for (const code of ['0004', '0005']) {
      await t.db.transaction((manager) =>
        saveOfficialData(manager, data(code)),
      );
    }
    const rows = await find();
    expect(rows.map(({ stockCode }) => stockCode)).toEqual(['0005']);
    await t.db.query('DELETE FROM companies WHERE id = $1', [rows[0].id]);
  });

  it('開放資料檔漏列的公司改用觀測站的數字，之後補上就以開放資料檔為準', async () => {
    const save = (data: Partial<OfficialData>) =>
      t.db.transaction((manager) =>
        saveOfficialData(manager, {
          companies: [company('0006', '測試戊公司', '測試戊')],
          salaries: [],
          mopsSalaries: [salary('0006', 2025, 610_000)],
          wages: [],
          ...data,
        }),
      );
    const official = async () => {
      const [{ data }] = [
        await get<Paginated<CompanyListItem>>('/companies?q=0006'),
      ];
      return data[0].official;
    };
    for (let i = 0; i < 2; i++) await save({});
    expect(await official()).toMatchObject({
      medianAnnual: 610_000,
      source: 'MOPS',
    });
    await save({ mopsSalaries: [salary('0006', 2025, 615_000)] });
    expect(await official()).toMatchObject({ medianAnnual: 615_000 });
    await save({ salaries: [salary('0006', 2025, 620_000)] });
    await save({});
    expect(await official()).toMatchObject({
      medianAnnual: 620_000,
      source: 'OPENAPI',
    });
    await t.db.query(`DELETE FROM companies WHERE "stockCode" = '0006'`);
  });

  it('列表依最新年度中位數排序，沒有中位數的排最後', async () => {
    const { data, meta } =
      await get<Paginated<CompanyListItem>>('/companies?limit=2');
    expect(meta).toEqual({ total: 3, page: 1, limit: 2, lastPage: 2 });
    expect(data.map(({ shortName }) => shortName)).toEqual([
      '測試乙',
      '測試甲',
    ]);
    expect(data[1]).toEqual({
      id: companyId,
      name: '臺灣測試甲股份有限公司',
      shortName: '測試甲',
      industry: '其他業',
      stockCode: '0001',
      market: 'TWSE',
      official: {
        year: 2025,
        averageAnnual: 800_000,
        medianAnnual: 700_000,
        medianChangePct: 2.05,
        source: 'OPENAPI',
      },
      interviewCount: 0,
      matchedDepartment: null,
    });
  });

  it('搜尋不分「台」與「臺」，且萬用字元視為一般文字', async () => {
    const names = async (q: string) =>
      (
        await get<CompanyListItem[]>(
          `/companies/search?q=${encodeURIComponent(q)}`,
        )
      ).map(({ shortName }) => shortName);
    expect(await names('台灣測試')).toEqual(['測試甲']);
    expect(await names('0002')).toEqual(['測試乙']);
    expect(await names('%')).toEqual(['測試乙']);
    expect(await names('_')).toEqual(['測試乙']);
    expect(await names('\\')).toEqual([]);
    expect(await names('\0')).toEqual([]);
    expect(await names('')).toEqual([]);
  });

  it('待審公司不出現在任何公開端點', async () => {
    const list = await get(`/companies?q=${encodeURIComponent('待審')}`);
    expect(list).toMatchObject({ data: [], meta: { total: 0 } });
    expect(
      await get(`/companies/search?q=${encodeURIComponent('待審')}`),
    ).toEqual([]);
    expect(await get('/companies/industries')).toEqual([
      { name: '其他業', companies: 3 },
    ]);
    expect(await get(`/companies/${pendingId}`, 404)).toEqual({
      statusCode: 404,
      message: '找不到這家公司',
    });
  });

  it.each([
    '/companies?limit=51',
    '/companies?page=0',
    '/companies?sort=name',
    '/companies/abc',
    '/companies/99999999999',
    '/companies/search?q=a&q=b',
  ])('拒絕不合法的參數：%s', (path) => get(path, 400));

  it('找不到的職務回 404', () => get('/roles/no-such-role', 404));

  it('統計以不同作者計算，未達門檻時數字為 null', async () => {
    const users: number[] = [];
    for (let i = 1; i <= 5; i++) {
      users.push((await t.signup(`author${i}`)).user.id);
    }
    const detail = () => get<CompanyDetail>(`/companies/${companyId}`);

    // 兩位作者、三筆公開投稿，外加一筆未審核
    await submit(users[0], 600_000);
    await submit(users[0], 9_000_000, 'PUBLISHED', 2020);
    await submit(users[1], 720_000);
    await submit(users[2], 1_200_000, 'PENDING');
    const below = await detail();
    expect(below.salaryStats).toEqual({
      contributors: null,
      required: 3,
      medianTotalAnnual: null,
      p25TotalAnnual: null,
      p75TotalAnnual: null,
      medianGuaranteedAnnual: null,
      medianBaseMonthly: null,
    });
    // 清單與全站總數也不透露未達門檻的人數；職務頁改給加權平均的推估
    expect(
      (await get<Overview>('/stats/overview')).salaryContributors,
    ).toBeNull();
    const role = () => get<RoleDetail>('/roles/test-role');
    expect((await get<RoleItem[]>('/roles'))[0].salaryContributors).toBeNull();
    expect((await role()).salaryEstimate).toEqual({
      year: 2024,
      annual: 680_000,
    });
    expect(below.interviewStats).toEqual({
      total: 3,
      offerRate: null,
      averageDifficulty: null,
    });

    await submit(users[2], 1_200_000);
    const atMedian = await detail();
    expect(atMedian.salaryStats).toMatchObject({
      contributors: 3,
      medianTotalAnnual: 700_000,
      p25TotalAnnual: null,
      medianBaseMonthly: 60_000,
    });
    expect((await role()).salaryEstimate).toBeNull();
    expect(atMedian.interviewStats).toEqual({
      total: 4,
      offerRate: 100,
      averageDifficulty: 4,
    });

    await submit(users[3], 840_000);
    await submit(users[4], 960_000);
    const { salaryStats, industryOfficial, interviewCount } = await detail();
    expect(salaryStats).toMatchObject({
      contributors: 5,
      medianTotalAnnual: 840_000,
      p25TotalAnnual: 720_000,
      p75TotalAnnual: 960_000,
    });
    expect(interviewCount).toBe(6);
    expect(industryOfficial).toEqual({
      year: 2025,
      medianAnnual: 800_000,
      companies: 2,
    });
  });

  it('網友統計未達門檻的公司提供各職務推估年薪', async () => {
    const codes = ['A', 'B', 'C', 'D', 'E', 'F', 'G'].map((c) => `T00${c}`);
    const medians = [1_000_000, 1_000_000, 1_000_000, 1_500_000, 2_500_000];
    await t.db.transaction((manager) =>
      saveOfficialData(manager, {
        companies: codes.map((code) => ({
          ...company(code, `推估${code}公司`, `推估${code}`),
          industry: code === 'T00G' ? '其他業' : '半導體業',
        })),
        salaries: codes.map((code, i) =>
          salary(code, 2025, medians[i] ?? null),
        ),
        mopsSalaries: [],
        wages: [],
      }),
    );
    const roles = t.db.getRepository(JobRole);
    await roles.insert([
      {
        slug: 'est-a',
        name: '推估甲',
        category: '測試',
        occupationName: '測試職類',
      },
      {
        slug: 'est-few',
        name: '推估少數',
        category: '測試',
        occupationName: '少數職類',
      },
    ]);
    await t.db.query(
      `UPDATE occupation_wages SET employees = 1000 WHERE industry = '製造業'`,
    );
    await t.db.query(
      `INSERT INTO occupation_wages (year, "industryCode", industry, occupation, employees, "monthlyRegular", annual)
       VALUES (2025, 'C000000000', '製造業', '少數職類', 999, 40000, 500000)`,
    );
    const estimate = async (code: string) => {
      const [{ id }] = await t.db.query<[{ id: number }]>(
        `SELECT id FROM companies WHERE "stockCode" = $1`,
        [code],
      );
      return (await get<CompanyDetail>(`/companies/${id}`)).salaryEstimate;
    };
    const row = {
      roles: [
        { slug: 'test-role', name: '測試職務' },
        { slug: 'est-a', name: '推估甲' },
      ],
      industryAnnual: 800_000,
    };
    const base = { industry: '製造業', wageYear: 2024 };
    expect(await estimate('T00D')).toEqual({
      ...base,
      company: { year: 2025, ratio: 1.5 },
      rows: [{ ...row, range: { min: 700_000, max: 1_200_000 } }],
    });
    // 超過兩倍只給下限；沒有公布中位數時只有行業平均
    expect(await estimate('T00E')).toEqual({
      ...base,
      company: { year: 2025, ratio: 2.5 },
      rows: [{ ...row, range: { min: 700_000, max: null } }],
    });
    expect(await estimate('T00F')).toEqual({
      ...base,
      company: null,
      rows: [{ ...row, range: null }],
    });
    // 產業對應不到單一行業大類；已達門檻
    expect(await estimate('T00G')).toBeNull();
    await t.db.query(
      `UPDATE companies SET industry = '半導體業' WHERE id = $1`,
      [companyId],
    );
    expect(await estimate('0001')).toBeNull();

    await t.db.query(`UPDATE companies SET industry = '其他業' WHERE id = $1`, [
      companyId,
    ]);
    await t.db.query(`DELETE FROM companies WHERE "stockCode" LIKE 'T00%'`);
    await t.db.query(`DELETE FROM job_roles WHERE slug LIKE 'est-%'`);
    await t.db.query(
      `DELETE FROM occupation_wages WHERE occupation = '少數職類'`,
    );
    await t.db.query(
      `UPDATE occupation_wages SET employees = 100 WHERE industry = '製造業'`,
    );
  });

  it('職務列出網友統計與勞動部各行業薪資', async () => {
    const [item] = await get<RoleItem[]>('/roles');
    expect(item).toEqual({
      slug: 'test-role',
      name: '測試職務',
      category: '測試',
      aliases: [],
      interviewCount: 6,
      salaryContributors: 5,
      officialMonthlyRange: { year: 2025, min: 40_000, max: 50_000 },
      hasPrep: false,
    });
    const detail = await get<RoleDetail>('/roles/test-role');
    expect(detail).toMatchObject(item);
    expect(detail.salaryStats.contributors).toBe(5);
    expect(detail.official).toEqual({
      occupation: '測試職類',
      year: 2025,
      industries: [
        {
          industry: '製造業',
          employees: 100,
          monthlyRegular: 50_000,
          annual: 800_000,
        },
        {
          industry: '批發及零售業',
          employees: 300,
          monthlyRegular: 40_000,
          annual: 640_000,
        },
      ],
    });
  });

  it('首頁統計為即時數字', async () => {
    expect(await get<Overview>('/stats/overview')).toEqual({
      companies: 3,
      companiesWithOfficialSalary: 2,
      officialSalaryYear: 2025,
      roles: 1,
      publishedInterviews: 6,
      salaryContributors: 5,
      openAccessUntil: null,
    });
    // 「其他職務」不是一個職務，不列入職務數
    await t.db
      .getRepository(JobRole)
      .insert({ slug: 'other', name: '其他職務', category: '其他' });
    expect((await get<Overview>('/stats/overview')).roles).toBe(1);
    expect(await get('/health')).toEqual({ status: 'ok' });
  });

  it('公開回應不含作者的 Email、暱稱、密碼或 userId', async () => {
    const paths = [
      '/companies',
      `/companies/${companyId}`,
      '/companies/industries',
      `/companies/search?q=${encodeURIComponent('測試')}`,
      '/roles',
      '/roles/test-role',
      '/stats/overview',
    ];
    for (const path of paths) {
      const { text } = await t.send('get', path).expect(200);
      expect(text).not.toMatch(/example\.test|暱稱author|password|userId/i);
    }
  });
});
