import type {
  AdminWorkplace,
  CompanyWorkplace,
  MyWorkplace,
  Paginated,
  ProgressReview,
  ProgressReviewResult,
  SaveWorkplace,
} from '@careerpilot/shared';
import { WorkplaceReport } from '../src/workplace/workplace-report.entity';
import { createCompany, untilBlocked, withTransaction } from './fixtures';
import { createTestApp, PASSWORD, type TestApp } from './test-app';

const NO_ANSWERS = {
  afterHours: null,
  leave: null,
  voice: null,
  raise: null,
  criteria: null,
  transfer: null,
  mentor: null,
  hours: null,
  funding: null,
  bond: null,
};

describe('工作體驗（e2e）', () => {
  let t: TestApp;
  let companyId: number;
  let moderator: string;
  let moderatorId: number;

  const input = (override: object = {}): SaveWorkplace => ({
    employment: 'CURRENT',
    leave: 'YES',
    mentor: 'NO',
    ...override,
  });
  const put = (token: string, override: object = {}, company = companyId) =>
    t.send('put', `/me/workplace/${company}`, { token }).send(input(override));
  const save = async (token: string, override?: object, company?: number) =>
    (await put(token, override, company).expect(200)).body as MyWorkplace;
  const mine = async (token: string) =>
    (await t.send('get', '/me/workplace', { token }).expect(200))
      .body as MyWorkplace[];
  const row = (userId: number, company = companyId) =>
    t.db
      .getRepository(WorkplaceReport)
      .findOneByOrFail({ userId, companyId: company });
  const queue = async (query = '') => {
    const res = await t
      .send('get', `/admin/workplace?limit=50&${query}`, { token: moderator })
      .expect(200);
    expect(res.text).not.toMatch(/example\.test|暱稱|userId/);
    return res.body as Paginated<AdminWorkplace>;
  };
  const reviewed = async (
    action: ProgressReview['action'],
    ...items: ProgressReview['items']
  ) =>
    (
      await t
        .send('post', '/admin/workplace/actions', { token: moderator })
        .send({ action, items })
        .expect(200)
    ).body as ProgressReviewResult;
  const verifiedUser = async (name: string) => {
    const { accessToken: token, user } = await t.signup(name);
    await t.verifyEmail(user.id);
    return { token, id: user.id };
  };
  const text = async (path: string) =>
    (await t.send('get', path).expect(200)).text;
  const stats = async (company: number) =>
    JSON.parse(
      await text(`/companies/${company}/workplace`),
    ) as CompanyWorkplace;

  beforeAll(async () => {
    t = await createTestApp();
    companyId = await createCompany(t, '測試甲公司');
    const result = await t.signupModerator('moderator');
    moderator = result.accessToken;
    moderatorId = result.user.id;
  });
  afterAll(() => t.app.close());
  beforeEach(() => t.db.query('DELETE FROM workplace_reports'));

  describe('我的回報', () => {
    it('需登入', async () => {
      await t.send('get', '/me/workplace').expect(401);
      await t
        .send('put', `/me/workplace/${companyId}`)
        .send(input())
        .expect(401);
      await t.send('delete', `/me/workplace/${companyId}`).expect(401);
    });

    it('一家公司一筆：再次儲存會整筆覆蓋，可以刪除', async () => {
      const { token } = await verifiedUser('crud');
      expect(await save(token)).toEqual({
        company: { id: companyId, name: '測試甲公司' },
        isNewCompany: false,
        employment: 'CURRENT',
        answers: { ...NO_ANSWERS, leave: 'YES', mentor: 'NO' },
        statsStatus: 'PENDING',
      });
      const updated = await save(token, {
        employment: 'FORMER',
        leave: undefined,
        bond: 'PARTLY',
      });
      expect(updated).toMatchObject({
        employment: 'FORMER',
        answers: { ...NO_ANSWERS, mentor: 'NO', bond: 'PARTLY' },
      });
      expect(await mine(token)).toEqual([updated]);

      const path = `/me/workplace/${companyId}`;
      await t.send('delete', path, { token }).expect(204);
      await t.send('delete', path, { token }).expect(404);
      expect(await mine(token)).toEqual([]);
    });

    it('只看得到、刪得到自己的', async () => {
      const { token } = await verifiedUser('owner');
      const { token: stranger } = await verifiedUser('stranger');
      await save(token);
      for (const as of [stranger, moderator]) {
        expect(await mine(as)).toEqual([]);
        await t
          .send('delete', `/me/workplace/${companyId}`, { token: as })
          .expect(404);
      }
      expect(await mine(token)).toHaveLength(1);
    });

    it('拒絕不合法的內容，錯誤訊息為中文', async () => {
      const { token } = await verifiedUser('invalid');
      const [{ id: pending }] = await t.db.query<[{ id: number }]>(
        `INSERT INTO companies (name) VALUES ('測試待審公司') RETURNING id`,
      );
      for (const [override, company] of [
        [{ leave: undefined, mentor: undefined }],
        [{ leave: null, mentor: null }],
        [{ leave: 'NOPE' }],
        [{ employment: 'NOPE' }],
        [{ employment: undefined }],
        [{}, 2_000_000_000],
        [{}, pending],
      ] as Array<[object, number?]>) {
        const res = await put(token, override, company);
        expect([override, res.status]).toEqual([override, 400]);
        for (const message of (res.body as { message: string[] }).message)
          expect(message).toMatch(/^\p{Script=Han}/u);
      }
      await put(token, { reviewStatus: 'INCLUDED' }).expect(400);
      expect(await mine(token)).toEqual([]);
    });

    it('可以新增清單外的公司：自己能修改，計入統計後才公開，沒人用就移除', async () => {
      const add = (token: string, override: object = {}) =>
        t
          .send('post', '/me/workplace', { token })
          .send({ ...input(), newCompanyName: '測試體驗新公司', ...override });
      const status = async (id: number) =>
        (
          await t.db.query<Array<{ status: string }>>(
            'SELECT status FROM companies WHERE id = $1',
            [id],
          )
        )[0]?.status;
      const { token, id: userId } = await verifiedUser('new-company');
      const { token: other } = await verifiedUser('new-company-other');

      await t.send('post', '/me/workplace').send(input()).expect(401);
      await add(token, { newCompanyName: undefined }).expect(400);
      await add(token, { newCompanyName: '甲' }).expect(400);
      await add(token, { leave: undefined, mentor: undefined }).expect(400);

      const created = (await add(token).expect(201)).body as MyWorkplace;
      expect(created.isNewCompany).toBe(true);
      const { id } = created.company;
      await t.send('get', `/companies/${id}`).expect(404);
      // 填過的不會被整筆覆蓋；待審中也能用編號修改自己的，別人不行
      await add(token, { leave: 'NO' }).expect(409);
      await save(token, { leave: 'PARTLY' }, id);
      await put(other, {}, id).expect(400);

      const [waiting] = (await queue()).data;
      expect(waiting).toMatchObject({ company: { id }, isNewCompany: true });
      await reviewed('INCLUDE', { id: waiting.id, version: waiting.version });
      expect(await status(id)).toBe('ACTIVE');
      expect((await mine(token))[0].isNewCompany).toBe(false);
      expect((await row(userId, id)).leave).toBe('PARTLY');

      const unused = (
        await add(token, { newCompanyName: '測試沒人用公司' }).expect(201)
      ).body as MyWorkplace;
      expect(await status(unused.company.id)).toBe('PENDING');
      await t
        .send('delete', `/me/workplace/${unused.company.id}`, { token })
        .expect(204);
      expect(await status(unused.company.id)).toBeUndefined();
    });

    it('每人最多 10 家公司，同時送出也一樣；同一家公司不會重複', async () => {
      const { token, id } = await verifiedUser('limit');
      const companies: number[] = [];
      for (let i = 0; i < 13; i++) {
        companies.push(await createCompany(t, `測試上限${i}`));
      }
      await t.db.query(
        `INSERT INTO workplace_reports ("userId", "companyId", employment, leave)
         SELECT $1, unnest($2::int[]), 'FORMER', 'YES'`,
        [id, companies.slice(0, 9)],
      );
      const statuses = await Promise.all(
        companies
          .slice(9)
          .map((company) => put(token, {}, company).then((r) => r.status)),
      );
      expect(statuses.sort()).toEqual([200, 409, 409, 409]);
      expect(await mine(token)).toHaveLength(10);
      // 到上限仍可修改既有的
      await save(token, { leave: 'NO' }, companies[0]);

      const { token: twice } = await verifiedUser('twice');
      const same = await Promise.all(
        [1, 2, 3].map(() => put(twice).then((r) => r.status)),
      );
      expect(same).toContain(200);
      expect(same.every((status) => [200, 409].includes(status))).toBe(true);
      expect(await mine(twice)).toHaveLength(1);
    });
  });

  describe('審核', () => {
    it('只開放給審核員', async () => {
      const { token } = await verifiedUser('not-moderator');
      for (const [method, path] of [
        ['get', '/admin/workplace'],
        ['post', '/admin/workplace/actions'],
      ] as const) {
        await t.send(method, path).expect(401);
        await t.send(method, path, { token }).expect(403);
      }
    });

    it('Email 未驗證的看不到也不能處理', async () => {
      const { token } = await verifiedUser('verified');
      const { accessToken: other, user } = await t.signup('unverified');
      await save(token);
      expect((await save(other)).statsStatus).toBe('UNVERIFIED');
      const { data } = await queue();
      expect(data).toEqual([
        {
          id: expect.any(Number) as number,
          version: 1,
          company: { id: companyId, name: '測試甲公司' },
          isNewCompany: false,
          employment: 'CURRENT',
          answers: { ...NO_ANSWERS, leave: 'YES', mentor: 'NO' },
          recentForCompany: 1,
          author: {
            joinedMonth: expect.stringMatching(/^\d{4}-\d{2}$/) as string,
            reports: 1,
          },
        },
      ]);
      const { id } = await row(user.id);
      expect(await reviewed('INCLUDE', { id, version: 1 })).toEqual({
        updated: 0,
        skipped: 1,
      });
      await t.verifyEmail(user.id);
      expect((await mine(other))[0].statsStatus).toBe('PENDING');
      expect((await queue()).data.map((r) => r.recentForCompany)).toEqual([
        2, 2,
      ]);
    });

    it('內容有變就退回待審並增加版本，相同則不變；舊版本不能處理；寫入紀錄', async () => {
      const { token, id: userId } = await verifiedUser('versions');
      await save(token);
      const { id } = await row(userId);
      await reviewed('INCLUDE', { id, version: 1 });
      expect((await save(token)).statsStatus).toBe('INCLUDED');
      let version = 1;
      for (const change of [
        { employment: 'FORMER' },
        { leave: 'NO' },
        { leave: undefined },
        { bond: 'YES' },
      ]) {
        expect((await save(token, change)).statsStatus).toBe('PENDING');
        version++;
        expect(await reviewed('INCLUDE', { id, version: version - 1 })).toEqual(
          { updated: 0, skipped: 1 },
        );
        expect(await reviewed('INCLUDE', { id, version })).toEqual({
          updated: 1,
          skipped: 0,
        });
      }
      await reviewed('EXCLUDE', { id, version });
      expect((await mine(token))[0].statsStatus).toBe('EXCLUDED');
      expect((await queue('status=EXCLUDED')).data).toHaveLength(1);
      const logs = await t.db.query<unknown[]>(
        `SELECT DISTINCT action, "moderatorId" FROM moderation_logs
         WHERE "workplaceReportId" = $1 ORDER BY action`,
        [id],
      );
      expect(logs).toEqual([
        { action: 'EXCLUDE', moderatorId },
        { action: 'INCLUDE', moderatorId },
      ]);
    });

    it('作者修改中：審核員等修改完成後，發現版本不同而略過', async () => {
      const { token, id: userId } = await verifiedUser('race-edit');
      await save(token);
      const { id } = await row(userId);
      await withTransaction(t, async (edit) => {
        await edit.query(
          `UPDATE workplace_reports SET leave = 'NO', version = 2 WHERE id = $1`,
          [id],
        );
        const pending = reviewed('INCLUDE', { id, version: 1 });
        await untilBlocked(t);
        await edit.commitTransaction();
        expect(await pending).toEqual({ updated: 0, skipped: 1 });
      });
    });

    it('刪除帳號後，回報全部刪除，審核紀錄保留但不再連結', async () => {
      const { token, id: userId } = await verifiedUser('leaving');
      await save(token);
      const { id } = await row(userId);
      await reviewed('INCLUDE', { id, version: 1 });
      const logs = () =>
        t.db.query<unknown[]>(
          `SELECT id FROM moderation_logs WHERE "workplaceReportId" = $1`,
          [id],
        );
      expect(await logs()).toHaveLength(1);
      const [{ count }] = await t.db.query<[{ count: string }]>(
        'SELECT count(*) FROM moderation_logs',
      );
      await t
        .send('delete', '/me', { token })
        .send({ password: PASSWORD })
        .expect(204);
      expect(
        await t.db.getRepository(WorkplaceReport).countBy({ userId }),
      ).toBe(0);
      expect(await logs()).toHaveLength(0);
      expect(await t.db.query('SELECT count(*) FROM moderation_logs')).toEqual([
        { count },
      ]);
    });
  });

  describe('公司統計', () => {
    let people = 0;
    /** 統計只看資料庫內容，不需要真的登入 */
    const add = async (
      company: number,
      override: Partial<WorkplaceReport> = {},
      { verified = true, email = `stats${++people}@example.test` } = {},
    ): Promise<void> => {
      const [{ id: userId }] = await t.db.query<[{ id: number }]>(
        `INSERT INTO users (email, password, nickname, "emailVerifiedAt")
         VALUES ($1, '-', '統計測試', CASE WHEN $2::boolean THEN now() END) RETURNING id`,
        [email, verified],
      );
      await t.db.getRepository(WorkplaceReport).insert({
        userId,
        companyId: company,
        employment: 'CURRENT',
        leave: 'YES',
        reviewStatus: 'INCLUDED',
        ...override,
      });
    };

    it('公司不存在或待審時回 404', async () => {
      await t.send('get', '/companies/2000000000/workplace').expect(404);
      const [{ id }] = await t.db.query<[{ id: number }]>(
        `INSERT INTO companies (name) VALUES ('測試待審公司') RETURNING id`,
      );
      await t.send('get', `/companies/${id}/workplace`).expect(404);
    });

    it('未滿 3 人時，公開端點與沒有人回報時完全相同', async () => {
      const paths = [
        `/companies/${companyId}/workplace`,
        `/companies/${companyId}`,
        '/companies',
        '/stats/overview',
      ];
      const snapshot = () => Promise.all(paths.map(text));
      const empty = await snapshot();
      expect(JSON.parse(empty[0])).toEqual({ questions: [] });
      for (let i = 0; i < 2; i++) {
        await add(companyId);
        expect(await snapshot()).toEqual(empty);
      }
    });

    it('每題各自計算人數：滿 3 人有中位數，滿 5 人才有比例', async () => {
      await add(companyId, { mentor: 'NO' });
      await add(companyId, { mentor: 'NO' });
      await add(companyId, { leave: 'NO' });
      expect(await stats(companyId)).toEqual({
        questions: [
          { question: 'leave', sample: '3-4', typical: 'YES', shares: null },
        ],
      });
      await add(companyId, { mentor: 'PARTLY' });
      await add(companyId);
      const body = await text(`/companies/${companyId}/workplace`);
      expect(JSON.parse(body)).toEqual({
        questions: [
          {
            question: 'leave',
            sample: '5-9',
            typical: 'YES',
            shares: [
              { answer: 'YES', percent: 80 },
              { answer: 'PARTLY', percent: 0 },
              { answer: 'NO', percent: 20 },
            ],
          },
          { question: 'mentor', sample: '3-4', typical: 'NO', shares: null },
        ],
      });
      expect(body).not.toMatch(/\d{4}-\d{2}|userId|version|"id"|CURRENT/);
    });

    it('未驗證、待審、已排除與別家公司的都不算', async () => {
      const other = await createCompany(t, '測試另一家');
      await add(companyId);
      await add(companyId);
      await add(companyId, {}, { verified: false });
      await add(companyId, { reviewStatus: 'PENDING' });
      await add(companyId, { reviewStatus: 'EXCLUDED' });
      await add(other);
      expect(await stats(companyId)).toEqual({ questions: [] });
      await add(companyId);
      expect((await stats(companyId)).questions).toHaveLength(1);
    });

    it('同一個信箱的多個帳號只算一人，取最近更新的一筆', async () => {
      const at = (day: number) => ({
        updatedAt: new Date(Date.UTC(2026, 0, day)),
      });
      await add(
        companyId,
        { leave: 'YES', ...at(1) },
        { email: 'one@example.test' },
      );
      await add(
        companyId,
        { leave: 'NO', ...at(3) },
        { email: 'one+a@example.test' },
      );
      await add(
        companyId,
        { leave: 'YES', ...at(2) },
        { email: 'one+b@example.test' },
      );
      await add(companyId, { leave: 'NO' }, { email: 'two@example.test' });
      expect(await stats(companyId)).toEqual({ questions: [] });
      await add(companyId, { leave: 'YES' });
      expect((await stats(companyId)).questions).toEqual([
        { question: 'leave', sample: '3-4', typical: 'NO', shares: null },
      ]);
    });

    it('從填寫到計入：審核後才出現，作者一修改就立即消失', async () => {
      const users = [];
      for (let i = 0; i < 3; i++) users.push(await verifiedUser(`flow${i}`));
      for (const { token } of users) await save(token);
      expect(await stats(companyId)).toEqual({ questions: [] });
      const { data } = await queue();
      await reviewed(
        'INCLUDE',
        ...data.map(({ id, version }) => ({ id, version })),
      );
      expect(
        (await stats(companyId)).questions.map(({ question }) => question),
      ).toEqual(['leave', 'mentor']);
      await save(users[0].token, { leave: 'NO' });
      expect(await stats(companyId)).toEqual({ questions: [] });
    });
  });
});
