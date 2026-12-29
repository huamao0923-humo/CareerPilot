import type {
  AdminCompany,
  AdminLog,
  AdminMember,
  AdminOverview,
  AdminProgress,
  AdminQaPost,
  AdminSubmission,
  AuthorAction,
  EditCompany,
  MemberAction,
  MyQaPost,
  Paginated,
} from '@careerpilot/shared';
import { saveOfficialData } from '../src/official-data/import';
import {
  createCompany,
  createRole,
  interview,
  moderate,
  ROLE_SLUG,
  submit,
} from './fixtures';
import { createTestApp, PASSWORD, type TestApp } from './test-app';

describe('後台管理（e2e）', () => {
  let t: TestApp;
  let companyId: number;
  let admin: string;
  let adminId: number;
  let owner: string;
  let ownerId: number;
  let moderator: string;
  let moderatorId: number;

  let count = 0;
  const newMember = async (verified = true) => {
    const name = `member${++count}`;
    const { accessToken: token, user } = await t.signup(name);
    if (verified) await t.verifyEmail(user.id);
    return { token, id: user.id, email: user.email };
  };
  const get = async <T>(path: string, token = admin) =>
    (await t.send('get', encodeURI(path), { token }).expect(200)).body as T;
  const companies = async (query: string) =>
    (await get<Paginated<AdminCompany>>(`/admin/companies?${query}`)).data;
  const members = async (query: string) =>
    (await get<Paginated<AdminMember>>(`/admin/members?${query}`)).data;
  const lastLog = async (target = '') =>
    (
      await get<Paginated<AdminLog>>(
        `/admin/logs?limit=1${target && `&target=${target}`}`,
      )
    ).data[0];
  const edit = (id: number, body: EditCompany) =>
    t.send('patch', `/admin/companies/${id}`, { token: admin }).send(body);
  const post = (path: string, body: object = {}, token = admin) =>
    t.send('post', path, { token }).send(body);
  const actOn = (
    id: number,
    action: MemberAction['action'],
    note?: string,
    token = admin,
  ) => post(`/admin/members/${id}/actions`, { action, note }, token);
  const ask = async (token: string) =>
    (
      await t
        .send('post', `/roles/${ROLE_SLUG}/questions`, { token })
        .send({ body: '測試提問：工作內容是什麼？' })
        .expect(201)
    ).body as MyQaPost;
  const actOnAuthor = (body: AuthorAction) =>
    post('/admin/authors/actions', body);
  const login = (email: string) =>
    t.send('post', '/auth/login').send({ email, password: PASSWORD });
  const progress = (
    token: string,
    newCompanyName: string,
    shareInStats: boolean,
  ) =>
    t
      .send('post', '/me/progress', { token })
      .send({
        newCompanyName,
        roleSlug: ROLE_SLUG,
        stage: 'FIRST_INTERVIEW',
        outcome: 'OFFER',
        month: new Date(Date.now() + 8 * 3_600_000).toISOString().slice(0, 7),
        waitBand: 'D7',
        shareInStats,
      })
      .expect(201);
  const pendingFrom = async (name: string) => {
    const { token } = await newMember();
    const submission = await submit(t, token, {
      newCompanyName: name,
      interview: interview(),
    });
    return { ...submission, token, companyId: submission.company.id };
  };

  beforeAll(async () => {
    t = await createTestApp();
    await createRole(t);
    companyId = await createCompany(t, '測試甲公司');
    const boss = await t.signupAdmin('boss');
    admin = boss.accessToken;
    adminId = boss.user.id;
    const top = await t.signupOwner('owner');
    owner = top.accessToken;
    ownerId = top.user.id;
    const helper = await t.signupModerator('helper');
    moderator = helper.accessToken;
    moderatorId = helper.user.id;
  });
  afterAll(() => t.app.close());

  describe('權限', () => {
    it.each<['get' | 'post' | 'patch', string]>([
      ['get', '/admin/companies'],
      ['patch', '/admin/companies/1'],
      ['post', '/admin/companies/1/activate'],
      ['post', '/admin/companies/1/merge'],
      ['get', '/admin/members'],
      ['post', '/admin/members/1/actions'],
      ['post', '/admin/authors/actions'],
      ['get', '/admin/logs'],
    ])('%s %s 只開放給管理員，審核員也不行', async (method, path) => {
      const { token } = await newMember();
      await t.send(method, path).expect(401);
      await t.send(method, path, { token }).expect(403);
      await t.send(method, path, { token: moderator }).expect(403);
    });

    it('總覽與審核清單開放給審核員與管理員', async () => {
      const { token } = await newMember();
      await t.send('get', '/admin/overview').expect(401);
      await t.send('get', '/admin/overview', { token }).expect(403);
      for (const staff of [moderator, admin, owner]) {
        await get('/admin/overview', staff);
        await get('/admin/submissions', staff);
      }
    });
  });

  it('總覽的數字與各清單相同，不含審核員看不到的回報', async () => {
    const { pending: before } = await get<AdminOverview>('/admin/overview');
    const { token, id } = await pendingFrom('總覽測試公司');
    await progress(token, '總覽進度公司', true);
    await progress(token, '沒有同意計入的公司', false);
    const unverified = await newMember(false);
    await progress(unverified.token, '沒有驗證的公司', true);

    const overview = await get<AdminOverview>('/admin/overview');
    expect(overview.pending).toEqual({
      ...before,
      submissions: before.submissions + 1,
      progress: before.progress + 1,
      companies: before.companies + 2,
    });
    const list = await get<Paginated<AdminCompany>>(
      '/admin/companies?status=PENDING',
    );
    expect(list.meta.total).toBe(overview.pending.companies);
    const [{ total }] = await t.db.query<[{ total: number }]>(
      'SELECT count(*)::int AS total FROM users',
    );
    expect(overview.members).toMatchObject({ total, newThisWeek: total });
    await moderate(t, admin, id, 'REJECT', '測試退回');
    expect(await companies('q=總覽測試公司')).toEqual([]);
  });

  describe('公司', () => {
    it('用名稱、簡稱或統編搜尋', async () => {
      await t.db.query(
        `INSERT INTO companies (name, "shortName", "taxId", status)
         VALUES ('臺灣搜尋股份有限公司', '搜尋簡稱', '20000001', 'ACTIVE')`,
      );
      for (const q of ['台灣搜尋', '搜尋簡稱', '20000001']) {
        expect(await companies(`q=${q}`)).toMatchObject([
          { taxId: '20000001', status: 'ACTIVE', editedFields: [] },
        ]);
      }
    });

    it('修改欄位並留下前後內容；沒有變更就不留紀錄', async () => {
      const id = await createCompany(t, '測試修改公司');
      const { body } = await edit(id, {
        industry: ' 機械五金業 ',
        websiteUrl: 'www.example.test',
        shortName: '',
      }).expect(200);
      expect(body).toMatchObject({
        industry: '機械五金業',
        websiteUrl: 'http://www.example.test/',
        shortName: null,
        editedFields: ['industry', 'websiteUrl'],
      });
      const log = await lastLog('COMPANY');
      expect(log).toMatchObject({
        action: 'EDIT_COMPANY',
        moderator: '暱稱boss',
        target: { type: 'COMPANY', id, label: '測試修改公司' },
        note: '產業：（空白） → 機械五金業；網址：（空白） → http://www.example.test/',
      });
      await edit(id, { industry: '機械五金業' }).expect(200);
      expect((await lastLog('COMPANY')).id).toBe(log.id);
    });

    it('擋下無效的網址、名稱與不存在的公司', async () => {
      const id = await createCompany(t, '測試驗證公司');
      await edit(id, { websiteUrl: 'javascript:alert(1)' }).expect(400);
      await edit(id, { websiteUrl: '不是網址' }).expect(400);
      await edit(id, { name: '' }).expect(400);
      await edit(id, { industry: '長'.repeat(51) }).expect(400);
      await edit(id, { name: '測試甲公司' }).expect(409);
      await edit(2_000_000_000, { industry: '其他業' }).expect(404);
      await t.db.query(`UPDATE companies SET "taxId" = $2 WHERE id = $1`, [
        id,
        '20000002',
      ]);
      await edit(id, { name: '想改成別的名稱' }).expect(409);
      await edit(id, { name: '測試驗證公司' }).expect(200);
    });

    it('改過的欄位，匯入上市櫃資料時不會覆蓋', async () => {
      const row = {
        stockCode: '7001',
        market: 'TWSE' as const,
        name: '測試上市公司',
        shortName: '原簡稱',
        taxId: '20000003',
        industry: '其他業',
        capital: 1,
        address: null,
        websiteUrl: null,
        status: 'ACTIVE' as const,
      };
      const run = (override: object = {}) =>
        t.db.transaction((manager) =>
          saveOfficialData(manager, {
            companies: [{ ...row, ...override }],
            salaries: [],
            mopsSalaries: [],
            wages: [],
          }),
        );
      await run();
      const [{ id }] = await companies('q=7001');
      await edit(id, { industry: '半導體業' }).expect(200);
      await run({ shortName: '新簡稱' });
      expect(await companies('q=7001')).toMatchObject([
        { industry: '半導體業', shortName: '新簡稱' },
      ]);
    });

    it('只在未同意計入的應徵紀錄裡的公司，管理員也看不到', async () => {
      const { token } = await newMember();
      await progress(token, '私人應徵公司', false);
      expect(await companies('q=私人應徵公司')).toEqual([]);
      const [{ id }] = await t.db.query<[{ id: number }]>(
        `SELECT id FROM companies WHERE name = '私人應徵公司'`,
      );
      await edit(id, { industry: '其他業' }).expect(404);
      await post(`/admin/companies/${id}/activate`).expect(404);
      await post(`/admin/companies/${id}/merge`, {
        targetId: companyId,
      }).expect(404);
    });

    it('公開待審公司', async () => {
      const { companyId: id } = await pendingFrom('測試待審公司');
      expect(await companies('q=測試待審公司')).toMatchObject([
        { id, status: 'PENDING' },
      ]);
      await post(`/admin/companies/${id}/activate`).expect(200);
      await t.send('get', `/companies/${id}`).expect(200);
      await post(`/admin/companies/${id}/activate`).expect(409);
      expect(await lastLog('COMPANY')).toMatchObject({
        action: 'ACTIVATE_COMPANY',
      });
    });

    it('把重複的待審公司併入既有公司，投稿與回報一起移過去', async () => {
      const {
        id,
        token,
        companyId: source,
      } = await pendingFrom('測試甲（重複）');
      await progress(token, '測試甲（重複）', true);
      const queue = async () =>
        (
          await get<Paginated<AdminProgress>>(
            '/admin/progress?status=PENDING&limit=50',
          )
        ).data;
      const old = (await queue()).find(({ company }) => company.id === source)!;

      const { body } = await post(`/admin/companies/${source}/merge`, {
        targetId: companyId,
      }).expect(200);
      expect(body).toMatchObject({ id: companyId, name: '測試甲公司' });
      expect(await companies('q=重複')).toEqual([]);
      const { data } = await get<Paginated<AdminSubmission>>(
        '/admin/submissions?limit=50',
      );
      expect(data.find((row) => row.id === id)).toMatchObject({
        company: { id: companyId },
        isNewCompany: false,
      });
      expect((await queue()).find((row) => row.id === old.id)).toMatchObject({
        company: { id: companyId },
        version: old.version + 1,
      });
      expect(await lastLog('COMPANY')).toMatchObject({
        action: 'MERGE_COMPANY',
        target: { id: companyId },
        note: '併入網友新增的「測試甲（重複）」',
      });
    });

    it('不能合併已公開的公司，也不能併入待審公司或自己', async () => {
      const active = await createCompany(t, '測試已公開公司');
      const a = await pendingFrom('待審公司一');
      const b = await pendingFrom('待審公司二');
      const merge = (from: number, targetId?: number) =>
        post(`/admin/companies/${from}/merge`, { targetId });
      await merge(active, companyId).expect(409);
      await merge(a.companyId, b.companyId).expect(409);
      await merge(a.companyId, a.companyId).expect(409);
      await merge(a.companyId, 2_000_000_000).expect(404);
      await merge(a.companyId).expect(400);
      expect(await companies('q=待審公司一')).toHaveLength(1);
    });

    it('同一位會員對兩家都回報過工作體驗時不合併，不會弄丟資料', async () => {
      const { token } = await newMember();
      const answers = { employment: 'CURRENT', leave: 'YES' };
      await t
        .send('post', '/me/workplace', { token })
        .send({ ...answers, newCompanyName: '體驗重複公司' })
        .expect(201);
      await t
        .send('put', `/me/workplace/${companyId}`, { token })
        .send(answers)
        .expect(200);
      const [{ id }] = await companies('q=體驗重複公司');
      await post(`/admin/companies/${id}/merge`, {
        targetId: companyId,
      }).expect(409);
      expect(await companies('q=體驗重複公司')).toHaveLength(1);
    });
  });

  describe('會員', () => {
    it('搜尋與篩選；不透露密碼或內容', async () => {
      const { id, email } = await newMember();
      const [found] = await members(`q=${email}`);
      expect(found).toEqual({
        id,
        email,
        nickname: expect.any(String) as string,
        role: 'USER',
        emailVerified: true,
        createdAt: expect.any(String) as string,
        suspendedAt: null,
        submissionCount: 0,
        qaPostCount: 0,
      });
      expect(
        (await members('filter=STAFF')).map((user) => user.id).sort(),
      ).toEqual([adminId, moderatorId, ownerId].sort());
      await t
        .send('get', '/admin/members?filter=ALL', { token: admin })
        .expect(400);
    });

    it('停用後立即登出且不能登入，恢復後可以', async () => {
      const { id, token, email } = await newMember();
      await actOn(id, 'SUSPEND').expect(400);
      const { body } = await actOn(id, 'SUSPEND', '大量灌水').expect(200);
      expect((body as AdminMember).suspendedAt).not.toBeNull();
      expect((await members('filter=SUSPENDED')).map((u) => u.id)).toContain(
        id,
      );
      expect(await lastLog('MEMBER')).toMatchObject({
        action: 'SUSPEND',
        note: '大量灌水',
        target: { type: 'MEMBER', id },
      });

      await t.send('get', '/me', { token }).expect(401);
      const denied = await login(email).expect(403);
      expect(denied.body).toEqual({
        statusCode: 403,
        message: '這個帳號已停用，無法登入',
      });
      // 密碼不對時不透露帳號已停用
      await t
        .send('post', '/auth/login')
        .send({ email, password: 'wrong-password-1' })
        .expect(401);

      await actOn(id, 'SUSPEND', '再一次').expect(409);
      await actOn(id, 'UNSUSPEND').expect(200);
      await login(email).expect(200);
      await actOn(id, 'UNSUSPEND').expect(409);
    });

    it('設定與取消審核員，立即生效', async () => {
      const { id, token } = await newMember();
      await actOn(id, 'GRANT_MODERATOR').expect(200);
      await get('/admin/overview', token);
      await actOn(id, 'GRANT_MODERATOR').expect(409);
      await actOn(id, 'SUSPEND', '要先取消身分').expect(409);
      await actOn(id, 'REVOKE_MODERATOR').expect(200);
      await t.send('get', '/admin/overview', { token }).expect(403);
      await actOn(id, 'REVOKE_MODERATOR').expect(409);
    });

    it('沒驗證 Email 或已停用的帳號不能設為審核員', async () => {
      const unverified = await newMember(false);
      await actOn(unverified.id, 'GRANT_MODERATOR').expect(409);
      const suspended = await newMember();
      await actOn(suspended.id, 'SUSPEND', '測試').expect(200);
      await actOn(suspended.id, 'GRANT_MODERATOR').expect(409);
    });

    it('不能變更自己、其他管理員或最高管理員', async () => {
      const other = await t.signupAdmin('otherboss');
      for (const id of [adminId, other.user.id, ownerId]) {
        await actOn(id, 'SUSPEND', '測試').expect(409);
        await actOn(id, 'REVOKE_MODERATOR').expect(409);
      }
      await actOn(2_000_000_000, 'UNSUSPEND').expect(404);
      await get('/admin/overview');
    });
  });

  describe('最高管理員', () => {
    const asOwner = (
      id: number,
      action: MemberAction['action'],
      note?: string,
    ) => actOn(id, action, note, owner);

    it('擁有管理員的所有權限', async () => {
      for (const path of ['overview', 'companies', 'members', 'logs']) {
        await get(`/admin/${path}`, owner);
      }
    });

    it('只有最高管理員能任免管理員，立即生效', async () => {
      const { id, token } = await newMember();
      await actOn(id, 'GRANT_ADMIN').expect(403);
      await asOwner(id, 'GRANT_MODERATOR').expect(200);
      await asOwner(id, 'GRANT_ADMIN').expect(200);
      await get('/admin/members', token);
      expect(await lastLog('MEMBER')).toMatchObject({
        action: 'GRANT_ADMIN',
        moderator: '暱稱owner',
        target: { id },
      });
      await asOwner(id, 'GRANT_ADMIN').expect(409);
      await asOwner(id, 'SUSPEND', '要先取消身分').expect(409);
      await actOn(id, 'REVOKE_ADMIN').expect(403);
      await asOwner(id, 'REVOKE_ADMIN').expect(200);
      await t.send('get', '/admin/overview', { token }).expect(403);
      await asOwner(id, 'REVOKE_ADMIN').expect(409);
    });

    it('沒驗證 Email 的帳號不能設為管理員；最高管理員不能在後台變更', async () => {
      const unverified = await newMember(false);
      await asOwner(unverified.id, 'GRANT_ADMIN').expect(409);
      const other = await t.signupOwner('otherowner');
      for (const id of [ownerId, other.user.id]) {
        await asOwner(id, 'REVOKE_ADMIN').expect(409);
        await asOwner(id, 'SUSPEND', '測試').expect(409);
      }
    });

    it('看得到某位會員的所有投稿與問答，不含別人的', async () => {
      const { token, id, email } = await newMember();
      const other = await newMember();
      const mine = await submit(t, token, {
        companyId,
        interview: interview(),
      });
      const rejected = await submit(t, token, {
        companyId,
        interview: interview(),
      });
      await moderate(t, admin, rejected.id, 'REJECT', '測試退回');
      await submit(t, other.token, { companyId, interview: interview() });
      const question = await ask(token);
      await ask(other.token);

      const path = `/admin/members/${id}`;
      expect(await get<AdminMember>(path, owner)).toMatchObject({ id, email });
      const submissions = await get<Paginated<AdminSubmission>>(
        `${path}/submissions`,
        owner,
      );
      expect(submissions.data.map((row) => [row.id, row.status])).toEqual([
        [rejected.id, 'REJECTED'],
        [mine.id, 'PENDING'],
      ]);
      expect(submissions.meta.total).toBe(2);
      const qa = await get<Paginated<AdminQaPost>>(`${path}/qa`, owner);
      expect(qa.data.map((row) => row.id)).toEqual([question.id]);
    });

    it('會員的內容只開放給最高管理員', async () => {
      const { token, id } = await newMember();
      for (const path of ['', '/submissions', '/qa']) {
        const url = `/admin/members/${id}${path}`;
        await t.send('get', url).expect(401);
        for (const denied of [token, moderator, admin]) {
          await t.send('get', url, { token: denied }).expect(403);
        }
      }
      await t
        .send('get', '/admin/members/2000000000', { token: owner })
        .expect(404);
    });
  });

  describe('從內容停用作者', () => {
    it('投稿：回應、清單與紀錄都不透露是哪個帳號', async () => {
      const { token } = await newMember();
      const { id } = await submit(t, token, {
        companyId,
        interview: interview(),
      });
      const target = { targetType: 'SUBMISSION' as const, id };
      await actOnAuthor({ ...target, action: 'SUSPEND' }).expect(400);
      const { body } = await actOnAuthor({
        ...target,
        action: 'SUSPEND',
        note: '廣告',
      }).expect(200);
      expect(body).toEqual({ suspended: true });
      await t.send('get', '/me', { token }).expect(401);

      const { data } = await get<Paginated<AdminSubmission>>(
        '/admin/submissions?limit=50',
      );
      const row = data.find((submission) => submission.id === id);
      expect(row).toMatchObject({ authorSuspended: true, status: 'PENDING' });
      const log = await lastLog();
      expect(log).toMatchObject({
        action: 'SUSPEND',
        target: { type: 'SUBMISSION', id, label: '測試甲公司 測試職稱' },
      });
      expect(JSON.stringify([row, log])).not.toMatch(/member\d+/);
      await actOnAuthor({ ...target, action: 'UNSUSPEND' }).expect(200);
      await t.send('get', '/me', { token }).expect(200);
    });

    it('問答；作者是審核人員時拒絕', async () => {
      const { token } = await newMember();
      const { id } = await ask(token);
      await actOnAuthor({
        targetType: 'QA',
        id,
        action: 'SUSPEND',
        note: '廣告',
      }).expect(200);
      await t.send('get', '/me', { token }).expect(401);

      const staffPost = await ask(moderator);
      await actOnAuthor({
        targetType: 'QA',
        id: staffPost.id,
        action: 'SUSPEND',
        note: '廣告',
      }).expect(409);
      await actOnAuthor({
        targetType: 'QA',
        id: 2_000_000_000,
        action: 'UNSUSPEND',
      }).expect(404);
    });
  });

  it('操作紀錄：進度回報不寫公司，會員刪除帳號後不留個資', async () => {
    const { token, id } = await newMember();
    await progress(token, '紀錄測試公司', true);
    const { data } = await get<Paginated<AdminProgress>>(
      '/admin/progress?status=PENDING&limit=50',
    );
    const report = data.find(({ company }) => company.name === '紀錄測試公司')!;
    await t
      .send('post', '/admin/progress/actions', { token: moderator })
      .send({ action: 'EXCLUDE', items: [report] })
      .expect(400);
    await t
      .send('post', '/admin/progress/actions', { token: moderator })
      .send({
        action: 'EXCLUDE',
        items: [{ id: report.id, version: report.version }],
      })
      .expect(200);
    expect(await lastLog('PROGRESS')).toMatchObject({
      moderator: '暱稱helper',
      action: 'EXCLUDE',
      target: { type: 'PROGRESS', id: report.id, label: '' },
    });

    await actOn(id, 'SUSPEND', '測試').expect(200);
    await t.db.query('DELETE FROM users WHERE id = $1', [id]);
    expect(await lastLog()).toMatchObject({ action: 'SUSPEND', target: null });
  });
});
