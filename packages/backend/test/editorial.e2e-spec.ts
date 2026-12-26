import type {
  AdminEditorialItem,
  CompanyDetail,
  CompanyListItem,
  CompanySearchItem,
  DepartmentCategoryItem,
  EditorialAction,
  EditorialContent,
  Paginated,
  RoleDetail,
  RoleItem,
} from '@careerpilot/shared';
import { PostgresQueryRunner } from 'typeorm/driver/postgres/PostgresQueryRunner';
import type { EditorialFiles } from '../src/editorial/editorial-files';
import { importEditorial } from '../src/editorial/import-editorial';
import { createRole } from './fixtures';
import { createTestApp, PASSWORD, type TestApp } from './test-app';

const SOURCE = 'https://example.test/source';
const DATE = '2026-01-01';

const department = (
  name: string,
  categories: string[],
  needsReview = false,
) => ({
  name,
  categories,
  needsReview,
});
const departments = (stockCode: string, list: object[]) => ({
  stockCode,
  companyName: `測試 ${stockCode}`,
  status: 'CURRENT',
  asOf: null,
  readAt: DATE,
  sourceUrl: SOURCE,
  sourceForm: 'text',
  note: null,
  departments: list,
});
const guide = (override: object = {}) => ({
  stockCode: '0001',
  company: '測試甲',
  audience: '一般應徵',
  steps: ['投遞', '面試'],
  assessments: [],
  replyTime: null,
  summary: '虛構的流程摘要',
  caution: null,
  sourceUrl: SOURCE,
  sourcePublisher: '公司官網',
  sourceDate: '2026-01',
  verifiedAt: DATE,
  reviewer: null,
  ...override,
});
const files = () => ({
  departments: {
    companies: [
      departments('0001', [
        department('智權總處', ['LGR']),
        department('研發處', ['RND', 'BIZ']),
        department('待歸類處', [], true),
      ]),
      departments('0002', [department('法務處', ['LGR'])]),
    ],
  },
  hiringGuides: {
    guides: [
      guide(),
      guide({ audience: '校園招募' }),
      guide({ stockCode: null, company: '沒有代號的公司' }),
    ],
  },
  companyGuides: {
    writtenAt: DATE,
    companies: [
      {
        company: '測試甲',
        stockCode: '0001',
        title: '虛構導覽',
        body: '第一段\n\n第二段',
        factsUsed: [
          { fact: '虛構事實一', sourceUrl: SOURCE },
          { fact: '虛構事實二', sourceUrl: SOURCE },
        ],
      },
    ],
  },
  companyNotes: {
    writtenAt: DATE,
    companies: [
      {
        company: '測試甲',
        stockCode: '0001',
        notes: [
          {
            topic: 'INTERVIEW',
            title: '虛構重點標題',
            body: '虛構重點內文',
            sources: [{ name: '公司官網', url: SOURCE }],
            evidence: '虛構佐證',
          },
        ],
      },
    ],
  },
  rolePrep: {
    writtenAt: DATE,
    roles: [
      {
        slug: 'test-role',
        name: '測試職務',
        overview: '虛構工作內容',
        interviewFocus: '虛構重點',
        questions: [{ question: '虛構題目', tests: '虛構能力' }],
        prep: ['虛構準備'],
      },
    ],
  },
});
const TOTAL = 7;

describe('編輯內容（e2e）', () => {
  let t: TestApp;
  let moderator: string;
  let companyId: number;

  const get = async <T>(path: string, status = 200): Promise<T> =>
    (await t.send('get', encodeURI(path)).expect(status)).body as T;
  const runImport = (content: EditorialFiles = files()) =>
    t.db.transaction((manager) => importEditorial(manager, content));
  const list = async (query = '') =>
    (
      await t
        .send('get', `/admin/editorial?limit=50&${query}`, { token: moderator })
        .expect(200)
    ).body as Paginated<AdminEditorialItem>;
  const find = async (kind: EditorialContent['kind'], text = '') => {
    const { data } = await list(`kind=${kind}`);
    const item = data.find((each) => JSON.stringify(each).includes(text));
    if (!item) throw new Error(`找不到 ${kind} ${text}`);
    return item;
  };
  const act = (
    {
      id,
      contentHash,
      status,
    }: Pick<AdminEditorialItem, 'id' | 'contentHash' | 'status'>,
    action: EditorialAction['action'],
    note?: string,
  ) =>
    t
      .send('post', `/admin/editorial/${id}/actions`, { token: moderator })
      .send({ action, contentHash, status, note });
  const approveAll = async () => {
    for (const item of (await list('status=PENDING')).data) {
      await act(item, 'APPROVE').expect(200);
    }
  };
  const logs = (id: number) =>
    t.db.query<Array<{ action: string; note: string | null }>>(
      `SELECT action, note FROM moderation_logs WHERE "editorialItemId" = $1 ORDER BY id`,
      [id],
    );

  beforeAll(async () => {
    t = await createTestApp();
    await createRole(t);
    await createRole(t, 'lawyer');
    // 測試智權：名稱含「智權」但沒有部門資料；資本額最小，用來確認排序不是靠資本額
    const rows = await t.db.query<Array<{ id: number }>>(
      `INSERT INTO companies (name, "shortName", "stockCode", capital, industry, status) VALUES
         ('測試甲公司', '測試甲', '0001', 900, '其他業', 'ACTIVE'),
         ('測試乙公司', NULL, '0002', 800, '其他業', 'ACTIVE'),
         ('測試智權公司', '測試丙', '0003', 1, '其他業', 'ACTIVE')
       RETURNING id`,
    );
    companyId = rows[0].id;
    moderator = (await t.signupModerator('moderator')).accessToken;
  });
  beforeEach(async () => {
    await t.db.query('DELETE FROM editorial_items');
    await runImport();
  });
  afterAll(() => t.app.close());

  it('核可前任何公開端點都沒有編輯內容', async () => {
    expect(await get(`/companies/${companyId}`)).toMatchObject({
      departments: null,
      hiringGuides: [],
      guide: null,
      notes: null,
    });
    expect(await get('/roles/test-role')).toMatchObject({
      hasPrep: false,
      prep: null,
    });
    const roles = await get<RoleItem[]>('/roles');
    expect(roles.map(({ hasPrep }) => hasPrep)).toEqual([false, false]);
    expect(await get('/companies/department-categories')).toEqual([]);
    expect(await get('/companies?dept=LGR')).toMatchObject({ data: [] });
    expect(await get('/companies/search?q=智權總')).toEqual([]);
    expect(await get('/companies?q=智權總')).toMatchObject({
      data: [],
      meta: { total: 0 },
    });
  });

  it('核可後公開，只含合約欄位', async () => {
    await approveAll();
    const detail = await get<CompanyDetail>(`/companies/${companyId}`);
    expect(detail).not.toHaveProperty('matchedDepartment');
    expect(detail.departments).toEqual({
      status: 'CURRENT',
      asOf: null,
      readAt: DATE,
      sourceUrl: SOURCE,
      note: null,
      groups: [
        {
          category: { code: 'BIZ', name: '事業群與產品線' },
          departments: ['研發處'],
          relatedRoles: [],
        },
        {
          category: { code: 'RND', name: '研發與技術' },
          departments: ['研發處'],
          relatedRoles: [],
        },
        {
          category: { code: 'LGR', name: '法務、法遵、稽核與風險' },
          departments: ['智權總處'],
          relatedRoles: [{ slug: 'lawyer', name: '測試職務 lawyer' }],
        },
        { category: null, departments: ['待歸類處'], relatedRoles: [] },
      ],
    });
    const hiringGuide = {
      audience: '一般應徵',
      steps: ['投遞', '面試'],
      assessments: [],
      replyTime: null,
      summary: '虛構的流程摘要',
      caution: null,
      sourceUrl: SOURCE,
      sourcePublisher: '公司官網',
      sourceDate: '2026-01',
      verifiedAt: DATE,
    };
    expect(detail.hiringGuides).toEqual([
      hiringGuide,
      { ...hiringGuide, audience: '校園招募' },
    ]);
    expect(detail.guide).toEqual({
      title: '虛構導覽',
      body: '第一段\n\n第二段',
      sources: [SOURCE],
      writtenAt: DATE,
    });
    expect(detail.notes).toEqual({
      notes: [
        {
          topic: 'INTERVIEW',
          department: null,
          title: '虛構重點標題',
          body: '虛構重點內文',
          sources: [{ name: '公司官網', url: SOURCE }],
        },
      ],
      writtenAt: DATE,
    });
    const role = await get<RoleDetail>('/roles/test-role');
    expect(role.hasPrep).toBe(true);
    expect(role.prep).toEqual({
      overview: '虛構工作內容',
      interviewFocus: '虛構重點',
      questions: [{ question: '虛構題目', tests: '虛構能力' }],
      prep: ['虛構準備'],
      writtenAt: DATE,
    });
    const roles = await get<RoleItem[]>('/roles');
    expect(roles.map(({ slug, hasPrep }) => [slug, hasPrep])).toEqual([
      ['test-role', true],
      ['lawyer', false],
    ]);

    for (const path of [
      '/companies',
      '/companies?dept=LGR',
      '/companies/department-categories',
      `/companies/${companyId}`,
      '/companies/search?q=智權',
      '/roles',
      '/roles/test-role',
    ]) {
      const { text } = await t.send('get', encodeURI(path)).expect(200);
      expect(text).not.toMatch(
        /review|factsUsed|虛構事實|evidence|虛構佐證|contentHash|"PUBLISHED"|暱稱|itemKey/i,
      );
    }
  });

  it('沒有股票代號的公司以統一編號匯入重點，重點可以標部門', async () => {
    const withTaxId = (taxId: string): EditorialFiles => {
      const base = files();
      const [first] = base.companyNotes.companies;
      const company = {
        ...first,
        stockCode: null,
        taxId,
        notes: [{ ...first.notes[0], topic: 'SALARY', department: 'RND' }],
      };
      return {
        ...base,
        companyNotes: { writtenAt: DATE, companies: [first, company] },
      };
    };
    await expect(runImport(withTaxId('87654321'))).rejects.toThrow(
      '找不到統一編號「87654321」',
    );
    const [{ id }] = await t.db.query<[{ id: number }]>(
      `INSERT INTO companies (name, "taxId", status) VALUES ('測試戊公司', '87654321', 'ACTIVE') RETURNING id`,
    );
    expect(await runImport(withTaxId('87654321'))).toMatchObject({ added: 1 });
    await approveAll();
    expect((await get<CompanyDetail>(`/companies/${id}`)).notes?.notes).toEqual(
      [
        expect.objectContaining({
          topic: 'SALARY',
          department: 'RND',
        }),
      ],
    );
    await t.db.query('DELETE FROM editorial_items');
    await t.db.query('DELETE FROM companies WHERE id = $1', [id]);
  });

  it('下架後立即不公開', async () => {
    await approveAll();
    await act(await find('DEPARTMENTS', '智權總處'), 'WITHDRAW', '說明').expect(
      200,
    );
    await act(await find('ROLE_PREP'), 'WITHDRAW', '說明').expect(200);
    expect(
      (await get<CompanyDetail>(`/companies/${companyId}`)).departments,
    ).toBeNull();
    expect(await get('/roles/test-role')).toMatchObject({
      hasPrep: false,
      prep: null,
    });
    expect(await get('/companies/search?q=智權總')).toEqual([]);
    expect(await get('/companies/department-categories')).toEqual([
      { code: 'LGR', name: '法務、法遵、稽核與風險', companies: 1 },
    ]);
  });

  it('公司篩選：依部門類別，並列出有資料的類別與公司數', async () => {
    await approveAll();
    expect(await get('/companies/department-categories')).toEqual([
      { code: 'BIZ', name: '事業群與產品線', companies: 1 },
      { code: 'RND', name: '研發與技術', companies: 1 },
      { code: 'LGR', name: '法務、法遵、稽核與風險', companies: 2 },
    ] satisfies DepartmentCategoryItem[]);
    const codes = async (query: string) => {
      const { data, meta } = await get<Paginated<CompanyListItem>>(
        `/companies?sort=capital&${query}`,
      );
      expect(meta.total).toBe(data.length);
      return data.map(({ stockCode }) => stockCode);
    };
    expect(await codes('dept=LGR')).toEqual(['0001', '0002']);
    expect(await codes('dept=RND')).toEqual(['0001']);
    expect(await codes('dept=HRA')).toEqual([]);
    expect(await codes('dept=LGR&q=乙')).toEqual(['0002']);
    expect(await codes('')).toEqual(['0001', '0002', '0003']);
    await get('/companies?dept=NOPE', 400);
    await get('/companies?dept=LGR&dept=RND', 400);
  });

  it('公司搜尋比對部門名稱，排在公司名稱符合者之後', async () => {
    await approveAll();
    const expected = [
      ['0003', null],
      ['0001', '智權總處'],
    ];
    const pick = (items: CompanySearchItem[]) =>
      items.map((item) => [item.stockCode, item.matchedDepartment]);
    expect(
      pick(await get<CompanySearchItem[]>('/companies/search?q=智權')),
    ).toEqual(expected);
    for (const sort of ['median', 'interviews', 'capital']) {
      const { data, meta } = await get<Paginated<CompanyListItem>>(
        `/companies?q=智權&sort=${sort}`,
      );
      expect(pick(data)).toEqual(expected);
      expect(meta.total).toBe(2);
    }
    // 簡稱為 null 的公司也要能只靠部門比對到
    expect(pick(await get('/companies/search?q=法務'))).toEqual([
      ['0002', '法務處'],
    ]);
    // 公司本身符合時不回傳部門；萬用字元視為一般文字
    expect(pick(await get('/companies/search?q=0001'))).toEqual([
      ['0001', null],
    ]);
    expect(await get('/companies/search?q=%')).toEqual([]);
  });

  describe('匯入', () => {
    it('第二次全部未變，且不影響審核狀態', async () => {
      await approveAll();
      expect(await runImport()).toEqual({
        added: 0,
        updated: 0,
        unchanged: TOTAL,
        deleted: 0,
        skipped: ['招募流程第 3 筆（沒有代號的公司 一般應徵）'],
      });
      expect((await list('status=PUBLISHED')).meta.total).toBe(TOTAL);
    });

    it('內容改變時，已公開的退回待審', async () => {
      await approveAll();
      const changed = files();
      changed.hiringGuides.guides[0] = guide({ summary: '修改後的摘要' });
      expect(await runImport(changed)).toMatchObject({
        added: 0,
        updated: 1,
        unchanged: TOTAL - 1,
        deleted: 0,
      });
      const pending = (await list('status=PENDING')).data;
      expect(pending).toMatchObject([
        { kind: 'HIRING_GUIDE', payload: { summary: '修改後的摘要' } },
      ]);
      const detail = await get<CompanyDetail>(`/companies/${companyId}`);
      expect(detail.hiringGuides.map(({ audience }) => audience)).toEqual([
        '校園招募',
      ]);
    });

    it('已下架的不因重新匯入、修改或從檔案移除而恢復或消失', async () => {
      await approveAll();
      const item = await find('HIRING_GUIDE', '校園招募');
      await act(item, 'WITHDRAW', '來源已移除').expect(200);
      const state = () =>
        find('HIRING_GUIDE', '校園招募').then(({ id, status, note }) => ({
          id,
          status,
          note,
        }));
      const withdrawn = {
        id: item.id,
        status: 'WITHDRAWN',
        note: '來源已移除',
      };
      expect(await runImport()).toMatchObject({ unchanged: TOTAL });
      expect(await state()).toEqual(withdrawn);

      const changed = files();
      changed.hiringGuides.guides[1] = guide({
        audience: '校園招募',
        summary: '修改後的摘要',
      });
      expect(await runImport(changed)).toMatchObject({ updated: 1 });
      expect(await state()).toEqual(withdrawn);

      changed.hiringGuides.guides.splice(1, 1);
      expect(await runImport(changed)).toMatchObject({ deleted: 0 });
      expect(await state()).toEqual(withdrawn);
      expect(
        (await get<CompanyDetail>(`/companies/${companyId}`)).hiringGuides,
      ).toHaveLength(1);
    });

    it('檔案中移除的項目會刪除，審核紀錄保留但不再連結', async () => {
      await approveAll();
      const { id } = await find('HIRING_GUIDE', '校園招募');
      const total = async () =>
        (
          await t.db.query<[{ count: number }]>(
            'SELECT count(*)::int AS count FROM moderation_logs',
          )
        )[0].count;
      const before = await total();
      const changed = files();
      changed.hiringGuides.guides.splice(1, 1);
      expect(await runImport(changed)).toMatchObject({
        unchanged: TOTAL - 1,
        deleted: 1,
      });
      expect((await list()).meta.total).toBe(TOTAL - 1);
      expect(await logs(id)).toEqual([]);
      expect(await total()).toBe(before);
    });

    it.each<[string, (content: ReturnType<typeof files>) => void, string]>([
      [
        '找不到的股票代號',
        ({ hiringGuides }) =>
          hiringGuides.guides.push(guide({ stockCode: '9999' })),
        '找不到股票代號「9999」',
      ],
      [
        '找不到的職務',
        ({ rolePrep }) =>
          rolePrep.roles.push({ ...rolePrep.roles[0], slug: 'no-such-role' }),
        '找不到職務「no-such-role」',
      ],
      [
        'javascript: 網址',
        ({ hiringGuides }) =>
          hiringGuides.guides.push(
            guide({ audience: '其他', sourceUrl: 'javascript:alert(1)' }),
          ),
        'sourceUrl 不是 http(s) 網址',
      ],
      [
        '重複的鍵',
        ({ hiringGuides }) => hiringGuides.guides.push(guide()),
        '鍵值重複「0001:一般應徵」',
      ],
      [
        '空的清單',
        ({ departments }) => (departments.companies = []),
        'companies 是空的',
      ],
    ])('%s：整批失敗，資料不變', async (_, breakFile, message) => {
      const snapshot = () =>
        t.db.query('SELECT * FROM editorial_items ORDER BY id');
      const before: unknown = await snapshot();
      const broken = files();
      // 同時放入一個合法的修改，確認它也沒有寫入
      broken.companyGuides.companies[0].title = '不應該出現的標題';
      breakFile(broken);
      await expect(runImport(broken)).rejects.toThrow(message);
      expect(await snapshot()).toEqual(before);
    });
  });

  describe('審核', () => {
    it.each<['get' | 'post', string]>([
      ['get', '/admin/editorial'],
      ['post', '/admin/editorial/1/actions'],
    ])('%s %s 只開放給審核員', async (method, path) => {
      const { accessToken: token } = await t.signup(`user-${method}`);
      await t.send(method, path).expect(401);
      await t.send(method, path, { token }).expect(403);
    });

    it('清單可依狀態與種類篩選並分頁，附上核對需要的資料', async () => {
      const { data, meta } = await list('status=PENDING');
      expect(meta).toMatchObject({ total: TOTAL });
      expect(data[0]).toMatchObject({
        kind: 'DEPARTMENTS',
        status: 'PENDING',
        company: { id: companyId, name: '測試甲公司' },
        roles: [],
        reviewedAt: null,
        reviewedBy: null,
        note: null,
      });
      expect(await find('COMPANY_GUIDE')).toMatchObject({
        payload: {
          factsUsed: [{ fact: '虛構事實一' }, { fact: '虛構事實二' }],
        },
      });
      expect(await find('ROLE_PREP')).toMatchObject({
        company: null,
        roles: [{ slug: 'test-role', name: '測試職務 test-role' }],
      });
      expect((await list('kind=DEPARTMENTS')).meta.total).toBe(2);
      const page = await t
        .send('get', '/admin/editorial?status=PENDING&limit=6&page=2', {
          token: moderator,
        })
        .expect(200);
      expect((page.body as Paginated<AdminEditorialItem>).data).toHaveLength(1);
      for (const query of ['status=NOPE', 'kind=NOPE', 'limit=51']) {
        await t
          .send('get', `/admin/editorial?${query}`, { token: moderator })
          .expect(400);
      }
    });

    it('已公開與已下架的清單，最近審核的在前', async () => {
      const [first, second] = (await list('status=PENDING')).data;
      const ids = async (status: string) =>
        (await list(`status=${status}`)).data.map(({ id }) => id);
      await act(second, 'APPROVE').expect(200);
      await act(first, 'APPROVE').expect(200);
      expect(await ids('PUBLISHED')).toEqual([first.id, second.id]);
      for (const item of [second, first]) {
        await act({ ...item, status: 'PUBLISHED' }, 'WITHDRAW', '說明').expect(
          200,
        );
      }
      expect(await ids('WITHDRAWN')).toEqual([first.id, second.id]);
    });

    it('核可與下架記下審核員並寫入紀錄，不能重複執行', async () => {
      const item = await find('ROLE_PREP');
      const { body } = await act(item, 'APPROVE').expect(200);
      const published = body as AdminEditorialItem;
      expect(body).toEqual({
        ...item,
        status: 'PUBLISHED',
        reviewedAt: expect.any(String) as string,
        reviewedBy: '暱稱moderator',
      });
      await act(published, 'APPROVE').expect(409);
      await act(published, 'WITHDRAW').expect(400);
      await act(published, 'WITHDRAW', '  ').expect(400);
      await act(published, 'WITHDRAW', '字'.repeat(501)).expect(400);
      const response = await act(published, 'WITHDRAW', '下架原因').expect(200);
      const withdrawn = response.body as AdminEditorialItem;
      expect(withdrawn).toMatchObject({
        status: 'WITHDRAWN',
        note: '下架原因',
      });
      await act(withdrawn, 'WITHDRAW', '再次下架').expect(409);
      // 還停在待審或已公開畫面的審核員，不能讓已下架的內容重新公開
      await act(item, 'APPROVE').expect(409);
      await act(published, 'APPROVE').expect(409);
      // 只能由看到已下架狀態的審核員再次核可，並清掉下架原因
      const again = await act(withdrawn, 'APPROVE').expect(200);
      expect(again.body).toMatchObject({ status: 'PUBLISHED', note: null });
      expect(await logs(item.id)).toEqual([
        { action: 'APPROVE', note: null },
        { action: 'WITHDRAW', note: '下架原因' },
        { action: 'APPROVE', note: null },
      ]);
    });

    it('看過的版本已被匯入更新時回 409', async () => {
      const stale = await find('HIRING_GUIDE', '一般應徵');
      const changed = files();
      changed.hiringGuides.guides[0] = guide({ summary: '修改後的摘要' });
      await runImport(changed);
      await act(stale, 'APPROVE').expect(409);
      await act(stale, 'WITHDRAW', '說明').expect(409);
      expect(await logs(stale.id)).toEqual([]);
      await act(await find('HIRING_GUIDE', '一般應徵'), 'APPROVE').expect(200);
    });

    it('拒絕缺少 contentHash 或 status、不存在的動作與項目', async () => {
      const item = await find('ROLE_PREP');
      const send = (body: object) =>
        t
          .send('post', `/admin/editorial/${item.id}/actions`, {
            token: moderator,
          })
          .send(body);
      const { contentHash, status } = item;
      await send({ action: 'APPROVE', status }).expect(400);
      await send({ action: 'APPROVE', contentHash }).expect(400);
      await send({ action: 'HIDE', contentHash, status }).expect(400);
      await act({ ...item, id: 2_000_000_000 }, 'APPROVE').expect(404);
    });

    it('同時核可同一筆，只成功一次', async () => {
      const item = await find('ROLE_PREP');
      const results = await Promise.all(
        Array.from({ length: 5 }, () => act(item, 'APPROVE')),
      );
      expect(results.map(({ status }) => status).sort()).toEqual([
        200, 409, 409, 409, 409,
      ]);
      expect(await logs(item.id)).toHaveLength(1);
    });

    it('審核員刪除帳號後，內容維持公開，只清空審核員', async () => {
      const { accessToken: token } = await t.signupModerator('leaving');
      const item = await find('ROLE_PREP');
      await t
        .send('post', `/admin/editorial/${item.id}/actions`, { token })
        .send({
          action: 'APPROVE',
          contentHash: item.contentHash,
          status: item.status,
        })
        .expect(200);
      await t
        .send('delete', '/me', { token })
        .send({ password: PASSWORD })
        .expect(204);
      expect(await find('ROLE_PREP')).toMatchObject({
        status: 'PUBLISHED',
        reviewedBy: null,
        reviewedAt: expect.any(String) as string,
      });
    });
  });

  it('查詢次數與筆數無關', async () => {
    await approveAll();
    const query = jest.spyOn(PostgresQueryRunner.prototype, 'query');
    const count = async (path: string) => {
      query.mockClear();
      await t.send('get', path, { token: moderator }).expect(200);
      return query.mock.calls.length;
    };
    const one = await count('/admin/editorial?limit=1');
    expect(
      Math.abs((await count('/admin/editorial?limit=50')) - one),
    ).toBeLessThanOrEqual(1);
    expect(await count('/companies?limit=1')).toBe(
      await count('/companies?limit=50'),
    );
    query.mockRestore();
  });

  it('migration 可在已有資料時還原並重新執行', async () => {
    await approveAll();
    await act(await find('ROLE_PREP'), 'WITHDRAW', '說明').expect(200);
    const count = async () =>
      (
        await t.db.query<[{ count: number }]>(
          'SELECT count(*)::int AS count FROM companies',
        )
      )[0].count;
    const companies = await count();
    // 後面加的 migration 也要先還原，才輪得到編輯內容這一支
    const isApplied = async () =>
      (
        await t.db.query<unknown[]>(
          `SELECT 1 FROM migrations WHERE name LIKE 'EditorialItems%'`,
        )
      ).length > 0;
    while (await isApplied()) await t.db.undoLastMigration();
    await expect(t.db.query('SELECT 1 FROM editorial_items')).rejects.toThrow(
      'editorial_items',
    );
    await t.db.query(
      `INSERT INTO moderation_logs (action) VALUES ('APPROVE'), ('RESOLVE_REPORT')`,
    );
    await t.db.runMigrations();
    expect(await count()).toBe(companies);
    const { upQueries } = await t.db.driver.createSchemaBuilder().log();
    expect(upQueries).toEqual([]);
    expect(await runImport()).toMatchObject({ added: TOTAL });
  });
});
