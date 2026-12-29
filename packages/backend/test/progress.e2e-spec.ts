import type {
  AdminProgress,
  CompanyProgress,
  MyProgress,
  Paginated,
  ProgressReview,
  ProgressReviewResult,
  SaveProgress,
} from '@careerpilot/shared';
import { ProgressReport } from '../src/progress/progress-report.entity';
import {
  createCompany,
  createRole,
  ROLE_SLUG,
  untilBlocked,
  withTransaction,
} from './fixtures';
import { createTestApp, PASSWORD, type TestApp } from './test-app';

const taipei = (offsetDays = 0) =>
  new Date(Date.now() + 8 * 3_600_000 + offsetDays * 86_400_000)
    .toISOString()
    .slice(0, 10);
const TODAY = taipei();
const THIS_MONTH = TODAY.slice(0, 7);
/** 月初到今天一定超過 30 天的最近月份 */
const OVER_30_MONTH = taipei(-31).slice(0, 7);
const shiftYear = (day: string, years: number) =>
  `${Number(day.slice(0, 4)) + years}${day.slice(4)}`;

describe('進度回報（e2e）', () => {
  let t: TestApp;
  let companyId: number;
  let roleId: number;
  let moderator: string;
  let moderatorId: number;

  const input = (override: object = {}): SaveProgress => ({
    companyId,
    roleSlug: ROLE_SLUG,
    stage: 'FIRST_INTERVIEW',
    outcome: 'OFFER',
    month: THIS_MONTH,
    waitBand: 'D14',
    salaryTiming: 'WITH_OFFER',
    shareInStats: true,
    ...override,
  });
  const save = async (token: string, override: object = {}) =>
    (
      await t
        .send('post', '/me/progress', { token })
        .send(input(override))
        .expect(201)
    ).body as MyProgress;
  const put = (token: string, id: number, override: object = {}) =>
    t.send('put', `/me/progress/${id}`, { token }).send(input(override));
  const mine = async (token: string) =>
    (await t.send('get', '/me/progress', { token }).expect(200))
      .body as MyProgress[];
  const row = async (id: number) =>
    t.db.getRepository(ProgressReport).findOneByOrFail({ id });
  const queue = async (query = '') => {
    const res = await t
      .send('get', `/admin/progress?limit=50&${query}`, { token: moderator })
      .expect(200);
    expect(res.text).not.toMatch(/example\.test|暱稱|userId/);
    return res.body as Paginated<AdminProgress>;
  };
  const review = (
    action: ProgressReview['action'],
    items: ProgressReview['items'],
  ) =>
    t
      .send('post', '/admin/progress/actions', { token: moderator })
      .send({ action, items });
  const reviewed = async (
    action: ProgressReview['action'],
    ...items: ProgressReview['items']
  ) => (await review(action, items).expect(200)).body as ProgressReviewResult;
  const verifiedUser = async (name: string) => {
    const { accessToken: token, user } = await t.signup(name);
    await t.verifyEmail(user.id);
    return { token, id: user.id };
  };
  const text = async (path: string) =>
    (await t.send('get', path).expect(200)).text;
  const progress = async (id: number) =>
    JSON.parse(await text(`/companies/${id}/progress`)) as CompanyProgress;

  beforeAll(async () => {
    t = await createTestApp();
    await createRole(t);
    [{ id: roleId }] = await t.db.query<[{ id: number }]>(
      'SELECT id FROM job_roles',
    );
    companyId = await createCompany(t, '測試甲公司');
    const result = await t.signupModerator('moderator');
    moderator = result.accessToken;
    moderatorId = result.user.id;
  });
  afterAll(() => t.app.close());

  describe('我的應徵紀錄', () => {
    it('需登入', async () => {
      await t.send('get', '/me/progress').expect(401);
      await t.send('post', '/me/progress').send(input()).expect(401);
      await t.send('put', '/me/progress/1').send(input()).expect(401);
      await t.send('delete', '/me/progress/1').expect(401);
    });

    it('新增、更新與刪除，只回傳合約欄位', async () => {
      const { token } = await verifiedUser('crud');
      const body = await save(token, {
        outcome: 'WAITING',
        waitingSince: TODAY,
        month: undefined,
        waitBand: undefined,
        salaryTiming: undefined,
        shareInStats: false,
      });
      expect(body).toEqual({
        id: expect.any(Number) as number,
        company: { id: companyId, name: '測試甲公司' },
        isNewCompany: false,
        role: { slug: ROLE_SLUG, name: '測試職務 test-role' },
        stage: 'FIRST_INTERVIEW',
        outcome: 'WAITING',
        month: THIS_MONTH,
        waitingSince: TODAY,
        waitBand: null,
        salaryTiming: null,
        shareInStats: false,
        statsStatus: 'PRIVATE',
      });
      const second = await save(token);
      const ids = async () => (await mine(token)).map(({ id }) => id);
      expect(await ids()).toEqual([second.id, body.id]);

      // 有結果後清空等待起算日，最近更新的排在前面
      const updated = await put(token, body.id).expect(200);
      expect(updated.body).toMatchObject({
        outcome: 'OFFER',
        waitingSince: null,
        waitBand: 'D14',
        statsStatus: 'PENDING',
      });
      expect(await mine(token)).toEqual([updated.body, second]);

      await t.send('delete', `/me/progress/${body.id}`, { token }).expect(204);
      expect(await ids()).toEqual([second.id]);
    });

    let accepted = 0;
    const waiting = {
      outcome: 'WAITING',
      month: undefined,
      waitBand: undefined,
    };
    it.each<[string, object]>([
      ['今天開始等', { ...waiting, waitingSince: TODAY }],
      ['一年前開始等', { ...waiting, waitingSince: taipei(-365) }],
      ['兩年前的月份', { month: shiftYear(THIS_MONTH, -2) }],
      [
        '沒消息',
        { outcome: 'NO_REPLY', waitBand: undefined, month: OVER_30_MONTH },
      ],
      ['等超過 30 天', { waitBand: 'OVER_30', month: OVER_30_MONTH }],
      ['自己退出', { outcome: 'WITHDRAWN', waitBand: undefined }],
      ['沒填薪資時間點', { salaryTiming: undefined }],
    ])('接受：%s', async (_name, override) => {
      const { token } = await verifiedUser(`ok${++accepted}`);
      await save(token, override);
    });

    it('拒絕不合法的內容，錯誤訊息為中文', async () => {
      const { token } = await verifiedUser('invalid');
      const cases: Array<[string, object]> = [
        ['公司不存在', { companyId: 2_000_000_000 }],
        ['沒有公司', { companyId: undefined }],
        ['同時指定既有與新公司', { newCompanyName: '測試新公司' }],
        ['新公司名稱過短', { companyId: undefined, newCompanyName: '甲' }],
        ['職務不存在', { roleSlug: 'no-such-role' }],
        ['關卡錯誤', { stage: 'NOPE' }],
        ['結果錯誤', { outcome: 'NOPE' }],
        ['下個月', { month: shiftYear(THIS_MONTH, 1) }],
        ['早於兩年前', { month: shiftYear(THIS_MONTH, -3) }],
        ['月份不存在', { month: `${TODAY.slice(0, 4)}-00` }],
        ['沒有月份', { month: undefined }],
        ['本月不可能等超過 30 天', { waitBand: 'OVER_30' }],
        ['本月不可能沒消息', { outcome: 'NO_REPLY', waitBand: undefined }],
        ['沒有等待級距', { waitBand: undefined }],
        ['等待級距錯誤', { waitBand: 'D1' }],
        ['沒消息卻有等待級距', { outcome: 'NO_REPLY' }],
        ['退出卻有等待級距', { outcome: 'WITHDRAWN' }],
        ['有結果卻有起算日', { waitingSince: TODAY }],
        ['等待中卻沒有起算日', waiting],
        [
          '等待中卻有月份',
          { ...waiting, waitingSince: TODAY, month: THIS_MONTH },
        ],
        [
          '等待中卻有等待級距',
          { ...waiting, waitingSince: TODAY, waitBand: 'D7' },
        ],
        ['明天開始等', { ...waiting, waitingSince: taipei(1) }],
        ['超過一年', { ...waiting, waitingSince: taipei(-367) }],
        ['日期不存在', { ...waiting, waitingSince: '2026-02-30' }],
        ['薪資時間點錯誤', { salaryTiming: 'NOPE' }],
        ['沒有表示是否同意', { shareInStats: undefined }],
        ['同意不是布林值', { shareInStats: 'true' }],
        ['自行指定審核狀態', { reviewStatus: 'INCLUDED' }],
      ];
      const { id } = await save(token);
      for (const [name, override] of cases) {
        for (const res of [
          await t.send('post', '/me/progress', { token }).send(input(override)),
          await put(token, id, override),
        ]) {
          expect([name, res.status]).toEqual([name, 400]);
          const { message } = res.body as { message: string[] };
          expect(Array.isArray(message)).toBe(true);
          if (name !== '自行指定審核狀態') {
            for (const each of message)
              expect(each).toMatch(/^\p{Script=Han}/u);
          }
        }
      }
      expect(await mine(token)).toHaveLength(1);
    });

    it('超過日期範圍的舊紀錄仍可取消同意，但不能改成別的過期日期', async () => {
      const { token } = await verifiedUser('old-records');
      const month = taipei(-800).slice(0, 7);
      const since = taipei(-400);
      const waiting = {
        outcome: 'WAITING',
        month: undefined,
        waitBand: undefined,
      };
      const done = await save(token);
      const still = await save(token, { ...waiting, waitingSince: TODAY });
      await t.db.query(
        `UPDATE progress_reports SET month = $2, "reviewStatus" = 'INCLUDED' WHERE id = $1`,
        [done.id, month],
      );
      await t.db.query(
        `UPDATE progress_reports SET month = $2, "waitingSince" = $3 WHERE id = $1`,
        [still.id, since.slice(0, 7), since],
      );
      for (const [id, dates, changed] of [
        [done.id, { month }, { month: taipei(-900).slice(0, 7) }],
        [
          still.id,
          { ...waiting, waitingSince: since },
          { ...waiting, waitingSince: taipei(-401) },
        ],
      ] as Array<[number, object, object]>) {
        await put(token, id, { ...changed, shareInStats: false }).expect(400);
        const { body } = await put(token, id, {
          ...dates,
          shareInStats: false,
        }).expect(200);
        expect((body as MyProgress).statsStatus).toBe('PRIVATE');
      }
      // 還在等很久的紀錄也能更新結果
      await put(token, still.id, { month: since.slice(0, 7) }).expect(200);
    });

    it('可以新增清單外的公司：自己能繼續更新，計入統計後才公開，沒人用就移除', async () => {
      const { token } = await verifiedUser('new-company');
      const { token: other } = await verifiedUser('new-company-other');
      const add = (as: string, override: object = {}) =>
        save(as, {
          companyId: undefined,
          newCompanyName: '測試進度新公司',
          ...override,
        });
      const status = async (id: number) =>
        (
          await t.db.query<Array<{ status: string }>>(
            'SELECT status FROM companies WHERE id = $1',
            [id],
          )
        )[0]?.status;

      const kept = await add(token, { shareInStats: false });
      expect(kept.isNewCompany).toBe(true);
      const { id } = kept.company;
      await t.send('get', `/companies/${id}`).expect(404);
      // 同名沿用同一家；別人不能用編號選
      expect((await add(other)).company.id).toBe(id);
      await t
        .send('post', '/me/progress', {
          token: (await verifiedUser('by-id')).token,
        })
        .send(input({ companyId: id }))
        .expect(400);
      // 原本就是這家的紀錄，待審中也能更新結果
      await put(token, kept.id, {
        companyId: id,
        outcome: 'REJECTED',
        shareInStats: false,
      }).expect(200);

      const [shared] = await mine(other);
      await t
        .send('delete', `/me/progress/${shared.id}`, { token: other })
        .expect(204);
      expect(await status(id)).toBe('PENDING');

      // 沒有同意計入的不送審，公司名稱也不會出現在審核清單
      const inQueue = async () =>
        (await queue()).data.filter(({ company }) => company.id === id);
      expect(await inQueue()).toEqual([]);
      const again = await add(other);
      const [waiting] = await inQueue();
      expect(waiting).toMatchObject({ id: again.id, isNewCompany: true });
      await reviewed('EXCLUDE', { id: again.id, version: waiting.version });
      expect(await status(id)).toBe('PENDING');
      await reviewed('INCLUDE', { id: again.id, version: waiting.version });
      expect(await status(id)).toBe('ACTIVE');
      await t.send('get', `/companies/${id}`).expect(200);
      expect((await mine(token))[0].isNewCompany).toBe(false);

      const unused = await add(token, { newCompanyName: '測試沒人用公司' });
      await t
        .send('delete', `/me/progress/${unused.id}`, { token })
        .expect(204);
      expect(await status(unused.company.id)).toBeUndefined();
    });

    it('待審公司不能選', async () => {
      const { token } = await verifiedUser('pending-company');
      const [{ id }] = await t.db.query<[{ id: number }]>(
        `INSERT INTO companies (name) VALUES ('測試待審公司') RETURNING id`,
      );
      await t
        .send('post', '/me/progress', { token })
        .send(input({ companyId: id }))
        .expect(400);
    });

    it('別人與審核員都不能更新或刪除，回應與不存在時相同', async () => {
      const { token } = await verifiedUser('owner');
      const { token: stranger } = await verifiedUser('stranger');
      const { id } = await save(token);
      const missing = { statusCode: 404, message: '找不到這筆紀錄' };
      for (const as of [stranger, moderator]) {
        for (const target of [id, 2_000_000_000]) {
          const updated = await put(as, target, { outcome: 'REJECTED' });
          const deleted = await t.send('delete', `/me/progress/${target}`, {
            token: as,
          });
          expect(updated.body).toEqual(missing);
          expect(deleted.body).toEqual(missing);
        }
        expect(await mine(as)).toEqual([]);
      }
      expect(await mine(token)).toMatchObject([{ id, outcome: 'OFFER' }]);
    });

    it('每人最多 200 筆，同時送出也一樣', async () => {
      const { token, id: userId } = await verifiedUser('limit');
      await t.db.query(
        `INSERT INTO progress_reports ("userId", "companyId", "roleId", stage, outcome, month)
         SELECT $1, $2, $3, 'APPLIED', 'NO_REPLY', '2026-01' FROM generate_series(1, 198)`,
        [userId, companyId, roleId],
      );
      const results = await Promise.all(
        Array.from({ length: 5 }, () =>
          t.send('post', '/me/progress', { token }).send(input()),
        ),
      );
      expect(results.map(({ status }) => status).sort()).toEqual([
        201, 201, 409, 409, 409,
      ]);
      expect(await mine(token)).toHaveLength(200);
      await t.db.query('DELETE FROM progress_reports WHERE "userId" = $1', [
        userId,
      ]);
    });
  });

  describe('審核', () => {
    beforeEach(() => t.db.query('DELETE FROM progress_reports'));

    it('只開放給審核員', async () => {
      const { token } = await verifiedUser('not-moderator');
      for (const [method, path] of [
        ['get', '/admin/progress'],
        ['post', '/admin/progress/actions'],
      ] as const) {
        await t.send(method, path).expect(401);
        await t.send(method, path, { token }).expect(403);
      }
    });

    it('沒有同意或 Email 未驗證的回報，審核員看不到也不能處理', async () => {
      const verified = await verifiedUser('sharing');
      const { accessToken: unverified, user } = await t.signup('unverified');
      const hidden = await save(verified.token, { shareInStats: false });
      const waiting = await save(unverified);
      expect(hidden.statsStatus).toBe('PRIVATE');
      expect(waiting.statsStatus).toBe('UNVERIFIED');
      const shared = await save(verified.token, { stage: 'APPLIED' });

      const { data, meta } = await queue();
      expect(meta.total).toBe(1);
      expect(data).toEqual([
        {
          id: shared.id,
          version: 1,
          company: { id: companyId, name: '測試甲公司' },
          isNewCompany: false,
          role: { slug: ROLE_SLUG, name: '測試職務 test-role' },
          stage: 'APPLIED',
          outcome: 'OFFER',
          month: THIS_MONTH,
          waitBand: 'D14',
          salaryTiming: 'WITH_OFFER',
          // 沒有同意的那一筆不算在內，審核員不會知道它存在
          author: {
            joinedMonth: THIS_MONTH,
            reports: 1,
            reportsForCompany: 1,
          },
        },
      ]);
      for (const { id } of [hidden, waiting]) {
        for (const action of ['INCLUDE', 'EXCLUDE'] as const) {
          expect(await reviewed(action, { id, version: 1 })).toEqual({
            updated: 0,
            skipped: 1,
          });
        }
        expect((await row(id)).reviewStatus).toBe('PENDING');
      }

      await t.verifyEmail(user.id);
      expect((await mine(unverified))[0].statsStatus).toBe('PENDING');
      expect((await queue()).data.map(({ id }) => id)).toEqual([
        waiting.id,
        shared.id,
      ]);
    });

    it('作者的回報數分開計算全部與同一家公司', async () => {
      const { token } = await verifiedUser('counts');
      const other = await createCompany(t, '測試另一家');
      await save(token);
      await save(token, { companyId: other });
      await save(token, { companyId: other, stage: 'APPLIED' });
      expect(
        (await queue()).data.map(({ company, author }) => [
          company.id,
          author.reports,
          author.reportsForCompany,
        ]),
      ).toEqual([
        [companyId, 3, 1],
        [other, 3, 2],
        [other, 3, 2],
      ]);
    });

    it('整頁處理：版本不符、不存在與狀態相同的略過，其他寫入紀錄', async () => {
      const { token } = await verifiedUser('bulk');
      const [a, b, c] = [
        await save(token),
        await save(token, { stage: 'TEST' }),
        await save(token, { stage: 'APPLIED' }),
      ];
      await put(token, b.id, { stage: 'TEST', outcome: 'REJECTED' }).expect(
        200,
      );
      expect(
        await reviewed(
          'INCLUDE',
          { id: a.id, version: 1 },
          { id: b.id, version: 1 },
          { id: c.id, version: 1 },
          { id: 2_000_000_000, version: 1 },
        ),
      ).toEqual({ updated: 2, skipped: 2 });
      expect((await queue()).data).toMatchObject([
        { id: b.id, version: 2, outcome: 'REJECTED' },
      ]);
      expect((await queue('status=INCLUDED')).data.map(({ id }) => id)).toEqual(
        [c.id, a.id],
      );
      expect(await reviewed('INCLUDE', { id: a.id, version: 1 })).toEqual({
        updated: 0,
        skipped: 1,
      });
      expect(await reviewed('EXCLUDE', { id: a.id, version: 1 })).toEqual({
        updated: 1,
        skipped: 0,
      });
      expect((await mine(token)).find(({ id }) => id === a.id)).toMatchObject({
        statsStatus: 'EXCLUDED',
      });
      await reviewed('INCLUDE', { id: a.id, version: 1 });
      const logs = await t.db.query<unknown[]>(
        `SELECT action, note, "moderatorId" FROM moderation_logs
         WHERE "progressReportId" = $1 ORDER BY id`,
        [a.id],
      );
      expect(logs).toEqual(
        ['INCLUDE', 'EXCLUDE', 'INCLUDE'].map((action) => ({
          action,
          note: null,
          moderatorId,
        })),
      );
    });

    it('拒絕不合法的審核', async () => {
      const item = { id: 1, version: 1 };
      for (const [action, items] of [
        ['INCLUDE', []],
        ['INCLUDE', [item, item]],
        [
          'INCLUDE',
          Array.from({ length: 101 }, (_, i) => ({ id: i + 1, version: 1 })),
        ],
        ['INCLUDE', [{ id: 1 }]],
        ['INCLUDE', [null]],
        ['INCLUDE', undefined],
        ['APPROVE', [item]],
      ] as Array<[ProgressReview['action'], ProgressReview['items']]>) {
        await review(action, items).expect(400);
      }
      await t
        .send('get', '/admin/progress?status=NOPE', { token: moderator })
        .expect(400);
    });

    it('任何影響統計的欄位變動都退回待審並增加版本，內容相同則不變', async () => {
      const { token } = await verifiedUser('versions');
      const other = await createCompany(t, '測試版本公司');
      await createRole(t, 'version-role');
      const { id } = await save(token);
      let version = 1;
      const include = async () => {
        expect(await reviewed('INCLUDE', { id, version })).toEqual({
          updated: 1,
          skipped: 0,
        });
      };
      await include();

      const before = await row(id);
      const same = await put(token, id).expect(200);
      expect((same.body as MyProgress).statsStatus).toBe('INCLUDED');
      expect(await row(id)).toEqual(before);

      let current: object = {};
      for (const change of [
        { companyId: other },
        { roleSlug: 'version-role' },
        { stage: 'TEST' },
        { outcome: 'REJECTED' },
        { month: shiftYear(THIS_MONTH, -1) },
        { waitBand: 'D30' },
        { salaryTiming: 'JOB_POST' },
        { outcome: 'NO_REPLY', waitBand: undefined },
      ]) {
        current = { ...current, ...change };
        const { body } = await put(token, id, current).expect(200);
        expect((body as MyProgress).statsStatus).toBe('PENDING');
        version++;
        expect(await row(id)).toMatchObject({
          version,
          reviewStatus: 'PENDING',
        });
        await include();
      }

      // 取消同意再重新勾選，也要重新審核
      await put(token, id, { ...current, shareInStats: false }).expect(200);
      expect((await mine(token))[0].statsStatus).toBe('PRIVATE');
      expect((await queue('status=INCLUDED')).data).toEqual([]);
      await put(token, id, current).expect(200);
      version += 2;
      expect(await row(id)).toMatchObject({ version, reviewStatus: 'PENDING' });
    });

    it('只改等待起算日、月份不變時，不影響審核', async () => {
      const { token } = await verifiedUser('waiting-since');
      // 上個月：1 號與 2 號一定都在一年內，也不晚於今天
      const lastMonth = taipei(-Number(TODAY.slice(8))).slice(0, 7);
      const waiting = {
        outcome: 'WAITING',
        month: undefined,
        waitBand: undefined,
      };
      const { id } = await save(token, {
        ...waiting,
        waitingSince: `${lastMonth}-01`,
      });
      await reviewed('INCLUDE', { id, version: 1 });
      const { body } = await put(token, id, {
        ...waiting,
        waitingSince: `${lastMonth}-02`,
      }).expect(200);
      expect(body).toMatchObject({
        waitingSince: `${lastMonth}-02`,
        statsStatus: 'INCLUDED',
      });
      expect((await row(id)).version).toBe(1);
    });

    describe('修改與審核同時發生', () => {
      it('作者先改：審核員等修改完成後，發現版本不同而略過', async () => {
        const { token } = await verifiedUser('race-edit');
        const { id } = await save(token);
        await withTransaction(t, async (edit) => {
          await edit.query(
            `UPDATE progress_reports SET outcome = 'REJECTED', version = 2 WHERE id = $1`,
            [id],
          );
          const pending = reviewed('INCLUDE', { id, version: 1 });
          await untilBlocked(t);
          await edit.commitTransaction();
          expect(await pending).toEqual({ updated: 0, skipped: 1 });
        });
        expect(await row(id)).toMatchObject({
          version: 2,
          reviewStatus: 'PENDING',
        });
      });

      it('審核員先計入：作者的修改接著退回待審', async () => {
        const { token } = await verifiedUser('race-review');
        const { id } = await save(token);
        await withTransaction(t, async (reviewing) => {
          await reviewing.query(
            `UPDATE progress_reports SET "reviewStatus" = 'INCLUDED' WHERE id = $1`,
            [id],
          );
          const pending = put(token, id, { outcome: 'REJECTED' }).then(
            ({ body }) => body as MyProgress,
          );
          await untilBlocked(t);
          await reviewing.commitTransaction();
          expect((await pending).statsStatus).toBe('PENDING');
        });
        expect(await row(id)).toMatchObject({
          version: 2,
          reviewStatus: 'PENDING',
          outcome: 'REJECTED',
        });
      });

      it('同時修改多次，每一種內容都有自己的版本', async () => {
        const { token } = await verifiedUser('race-edits');
        const { id } = await save(token);
        await Promise.all(
          ['APPLIED', 'TEST', 'LATER_INTERVIEW'].map((stage) =>
            put(token, id, { stage }).expect(200),
          ),
        );
        expect((await row(id)).version).toBe(4);
      });

      it('大量同時修改與計入，已計入的一定是審核過的內容', async () => {
        const { token } = await verifiedUser('race-many');
        const { id } = await save(token);
        for (let version = 1; version <= 5; version++) {
          const band = version % 2 ? 'D30' : 'D14';
          await Promise.all([
            put(token, id, { waitBand: band }).expect(200),
            reviewed('INCLUDE', { id, version }),
          ]);
          expect(await row(id)).toMatchObject({
            version: version + 1,
            waitBand: band,
            reviewStatus: 'PENDING',
          });
        }
      });
    });

    it('刪除帳號與整頁審核同時發生，不會互相等待', async () => {
      const { token } = await verifiedUser('race-leaving');
      const items: ProgressReview['items'] = [];
      for (const stage of ['APPLIED', 'TEST', 'FIRST_INTERVIEW']) {
        items.push({ id: (await save(token, { stage })).id, version: 1 });
      }
      // 更新過的那筆在資料表裡排到最後，實際順序與 id 不同
      await reviewed('INCLUDE', items[0]);
      await withTransaction(t, async (holder) => {
        await holder.query(
          'SELECT 1 FROM progress_reports WHERE id = $1 FOR UPDATE',
          [items[2].id],
        );
        const leaving = t
          .send('delete', '/me', { token })
          .send({ password: PASSWORD })
          .then(({ status }) => status);
        await untilBlocked(t);
        const reviewing = review('EXCLUDE', items).then(({ status }) => status);
        await untilBlocked(t, 2);
        await holder.commitTransaction();
        expect(await Promise.all([leaving, reviewing])).toEqual([204, 200]);
      });
    });

    it('刪除帳號後，回報全部刪除，審核紀錄保留但不再連結', async () => {
      const { token, id: userId } = await verifiedUser('leaving');
      const { id } = await save(token);
      await save(token, { shareInStats: false });
      await reviewed('INCLUDE', { id, version: 1 });
      const logCount = () =>
        t.db.query<unknown[]>(
          `SELECT count(*)::int, count("progressReportId")::int AS linked
           FROM moderation_logs WHERE action = 'INCLUDE'`,
        );
      const [before] = (await logCount()) as [
        { count: number; linked: number },
      ];
      await t
        .send('delete', '/me', { token })
        .send({ password: PASSWORD })
        .expect(204);
      expect(await t.db.getRepository(ProgressReport).countBy({ userId })).toBe(
        0,
      );
      expect(await logCount()).toEqual([
        { count: before.count, linked: before.linked - 1 },
      ]);
    });
  });

  describe('公司統計', () => {
    const NONE: CompanyProgress = {
      company: [],
      roles: [],
      industry: null,
      salaryTiming: null,
    };
    let userCount = 0;
    /** 統計只看資料庫內容，不需要真的登入 */
    const newUser = async (
      verified = true,
      email = `stats${++userCount}@example.test`,
    ): Promise<number> => {
      const [{ id }] = await t.db.query<[{ id: number }]>(
        `INSERT INTO users (email, password, nickname, "emailVerifiedAt")
         VALUES ($1, '-', '統計測試', CASE WHEN $2::boolean THEN now() END) RETURNING id`,
        [email, verified],
      );
      return id;
    };
    const newCompany = async (
      industry: string | null = null,
      status = 'ACTIVE',
    ): Promise<number> => {
      const [{ id }] = await t.db.query<[{ id: number }]>(
        `INSERT INTO companies (name, industry, status) VALUES ('統計測試公司', $1, $2) RETURNING id`,
        [industry, status],
      );
      return id;
    };
    const add = async (
      company: number,
      override: Partial<ProgressReport> = {},
    ): Promise<number> => {
      const { userId, ...rest } = override;
      const user = userId ?? (await newUser());
      await t.db.getRepository(ProgressReport).insert({
        userId: user,
        companyId: company,
        roleId,
        stage: 'FIRST_INTERVIEW',
        outcome: 'OFFER',
        month: '2026-01',
        waitBand: 'D7',
        shareInStats: true,
        reviewStatus: 'INCLUDED',
        ...rest,
      });
      return user;
    };

    it('公司不存在或待審時回 404', async () => {
      await t.send('get', '/companies/2000000000/progress').expect(404);
      const pending = await newCompany(null, 'PENDING');
      await t.send('get', `/companies/${pending}/progress`).expect(404);
    });

    it('未滿 3 人時，任何公開端點都與沒有人回報時完全相同', async () => {
      const company = await newCompany('門檻測試業');
      const paths = [
        `/companies/${company}/progress`,
        `/companies/${company}`,
        '/companies?industry=' + encodeURIComponent('門檻測試業'),
        '/companies/industries',
        '/companies/search?q=' + encodeURIComponent('統計測試'),
        '/roles',
        `/roles/${ROLE_SLUG}`,
        `/roles/${ROLE_SLUG}/qa`,
        '/stats/overview',
        '/interviews',
      ];
      const snapshot = () => Promise.all(paths.map(text));
      const empty = await snapshot();
      expect(JSON.parse(empty[0])).toEqual({
        ...NONE,
        industry: { name: '門檻測試業', stats: [] },
      });
      for (let people = 1; people <= 2; people++) {
        await add(company, { salaryTiming: 'JOB_POST' });
        await add(company, { stage: 'APPLIED', userId: await newUser() });
        expect(await snapshot()).toEqual(empty);
      }
    });

    it('3、4 人只有級距與約略的等待時間，5 人才有比例、職務、產業與薪資時機', async () => {
      const company = await newCompany('級距測試業');
      const report = (override: Partial<ProgressReport>) =>
        add(company, { salaryTiming: 'WITH_OFFER', ...override });
      await report({ waitBand: 'D7' });
      await report({ waitBand: 'D30', outcome: 'REJECTED' });
      await report({ waitBand: 'D14' });
      const three = await progress(company);
      expect(three).toEqual({
        company: [
          {
            phase: 'INTERVIEW',
            sample: '3-4',
            typicalWait: 'D14',
            waitShares: null,
            outcomeShares: null,
          },
        ],
        roles: [],
        industry: { name: '級距測試業', stats: [] },
        salaryTiming: null,
      });
      // 第 4 人不改變任何內容，看不出人數增加
      await report({ waitBand: 'D14' });
      expect(await progress(company)).toEqual(three);

      await report({ outcome: 'NO_REPLY', waitBand: null });
      const stats = {
        phase: 'INTERVIEW',
        sample: '5-9',
        typicalWait: 'D14',
        waitShares: [
          { band: 'D7', percent: 20 },
          { band: 'D14', percent: 40 },
          { band: 'D30', percent: 20 },
          { band: 'OVER_30', percent: 20 },
        ],
        outcomeShares: [
          { outcome: 'ADVANCED', percent: 0 },
          { outcome: 'OFFER', percent: 60 },
          { outcome: 'REJECTED', percent: 20 },
          { outcome: 'NO_REPLY', percent: 20 },
        ],
      };
      const five = await progress(company);
      expect(five).toEqual({
        company: [stats],
        roles: [
          {
            role: { slug: ROLE_SLUG, name: '測試職務 test-role' },
            stats,
          },
        ],
        industry: { name: '級距測試業', stats: [stats] },
        salaryTiming: {
          sample: '5-9',
          shares: [
            { timing: 'JOB_POST', percent: 0 },
            { timing: 'BEFORE_INTERVIEW', percent: 0 },
            { timing: 'DURING_INTERVIEW', percent: 0 },
            { timing: 'WITH_OFFER', percent: 100 },
          ],
        },
      });
    });

    it('同一人回報多筆只算一人，取最近一筆', async () => {
      const company = await newCompany();
      const [a, b] = [await newUser(), await newUser()];
      for (const userId of [a, b]) {
        for (let i = 0; i < 4; i++) await add(company, { userId });
      }
      expect(await progress(company)).toEqual(NONE);
      await add(company);
      // 三人都是 D7；a、b 較新的回報改變中位數，較舊的不影響
      await add(company, { userId: a, month: '2026-03', waitBand: 'D30' });
      await add(company, { userId: b, month: '2025-01', waitBand: 'OVER_30' });
      expect((await progress(company)).company[0].typicalWait).toBe('D7');
      // 同月份以後寫入的為準
      await add(company, { userId: b, waitBand: 'D30' });
      expect((await progress(company)).company[0]).toMatchObject({
        sample: '3-4',
        typicalWait: 'D30',
      });
    });

    it('未同意、未驗證、待審、已排除、還在等與自己退出的都不算', async () => {
      const company = await newCompany();
      await add(company, { salaryTiming: 'JOB_POST' });
      await add(company, { salaryTiming: 'JOB_POST' });
      const excluded: Array<Partial<ProgressReport>> = [
        { shareInStats: false },
        { userId: await newUser(false) },
        { reviewStatus: 'PENDING' },
        { reviewStatus: 'EXCLUDED' },
        { outcome: 'WAITING', waitingSince: '2026-01-05', waitBand: null },
        { outcome: 'WITHDRAWN', waitBand: null },
      ];
      for (const override of excluded) {
        await add(company, { salaryTiming: 'JOB_POST', ...override });
        expect(await progress(company)).toEqual(NONE);
      }
      await add(company);
      expect((await progress(company)).company).toHaveLength(1);
    });

    it('同一人較新的「還在等」不會蓋掉先前的結果', async () => {
      const company = await newCompany();
      const userId = await add(company);
      await add(company);
      await add(company);
      await add(company, {
        userId,
        month: '2026-05',
        outcome: 'WAITING',
        waitingSince: '2026-05-01',
        waitBand: null,
      });
      expect((await progress(company)).company).toHaveLength(1);
    });

    it('投履歷後與面試後分開計算人數與等待時間', async () => {
      const company = await newCompany();
      for (let i = 0; i < 2; i++) {
        await add(company, { stage: 'APPLIED', waitBand: 'OVER_30' });
        await add(company, { stage: 'TEST' });
      }
      expect(await progress(company)).toEqual(NONE);
      const userId = await add(company, {
        stage: 'APPLIED',
        waitBand: 'OVER_30',
      });
      expect((await progress(company)).company).toMatchObject([
        { phase: 'APPLICATION', typicalWait: 'OVER_30' },
      ]);
      // 同一人在兩個階段各算一次；測驗、第一次與之後的面試合併計算
      await add(company, { userId, stage: 'LATER_INTERVIEW' });
      expect((await progress(company)).company).toMatchObject([
        { phase: 'APPLICATION', sample: '3-4', typicalWait: 'OVER_30' },
        { phase: 'INTERVIEW', sample: '3-4', typicalWait: 'D7' },
      ]);
    });

    it('沒消息視為等超過 30 天', async () => {
      const company = await newCompany();
      await add(company, { waitBand: 'D7' });
      await add(company, { outcome: 'NO_REPLY', waitBand: null });
      await add(company, { outcome: 'NO_REPLY', waitBand: null });
      expect((await progress(company)).company[0].typicalWait).toBe('OVER_30');
    });

    it('職務只算面試後、滿 5 人才出現，不把「其他職務」當成一個職務', async () => {
      const company = await newCompany();
      await createRole(t, 'other');
      const [{ id: otherRoleId }] = await t.db.query<[{ id: number }]>(
        `SELECT id FROM job_roles WHERE slug = 'other'`,
      );
      for (let i = 0; i < 5; i++) {
        await add(company, { stage: 'APPLIED' });
        await add(company, { roleId: otherRoleId });
      }
      for (let i = 0; i < 4; i++) await add(company);
      const before = await progress(company);
      expect(before.company.map(({ sample }) => sample)).toEqual([
        '5-9',
        '5-9',
      ]);
      expect(before.roles).toEqual([]);
      await add(company);
      expect((await progress(company)).roles).toMatchObject([
        {
          role: { slug: ROLE_SLUG },
          stats: { phase: 'INTERVIEW', sample: '5-9' },
        },
      ]);
    });

    it('同產業跨公司計算，滿 5 人才出現；待審公司不算', async () => {
      const industry = '跨公司測試業';
      const [a, b, pending] = [
        await newCompany(industry),
        await newCompany(industry),
        await newCompany(industry, 'PENDING'),
      ];
      const userId = await add(a);
      await add(a);
      await add(b, { userId });
      await add(b);
      await add(b);
      await add(pending);
      await add(pending);
      // 四個人，其中一人在兩家公司各回報一筆
      expect((await progress(a)).industry).toEqual({
        name: industry,
        stats: [],
      });
      await add(b);
      for (const company of [a, b]) {
        expect((await progress(company)).industry).toMatchObject({
          name: industry,
          stats: [{ phase: 'INTERVIEW', sample: '5-9' }],
        });
      }
      expect((await progress(a)).company).toEqual([]);
    });

    it('減去已公開的職務後只剩 1 到 4 人時，不顯示職務', async () => {
      const company = await newCompany();
      await createRole(t, 'small-role');
      const [{ id: smallRoleId }] = await t.db.query<[{ id: number }]>(
        `SELECT id FROM job_roles WHERE slug = 'small-role'`,
      );
      const roleSlugs = async () =>
        (await progress(company)).roles.map(({ role }) => role.slug);
      const users: number[] = [];
      for (let i = 0; i < 5; i++) {
        users.push(await add(company, { outcome: 'REJECTED' }));
      }
      expect(await roleSlugs()).toEqual([ROLE_SLUG]);
      // 投履歷後的回報不在職務統計裡，不影響
      await add(company, { roleId: smallRoleId, stage: 'APPLIED' });
      expect(await roleSlugs()).toEqual([ROLE_SLUG]);

      // 同一人較新的回報屬於別的職務，公司統計採用的是那一筆
      await add(company, {
        userId: users[0],
        roleId: smallRoleId,
        month: '2026-02',
      });
      for (let i = 0; i < 3; i++) {
        expect(await roleSlugs()).toEqual([]);
        expect((await progress(company)).company).not.toEqual([]);
        await add(company, { roleId: smallRoleId });
      }
      expect(await roleSlugs()).toEqual([]);
      await add(company, { roleId: smallRoleId });
      expect(await roleSlugs()).toEqual([ROLE_SLUG, 'small-role']);
    });

    it('減去有比例的公司後只剩 1 到 4 人時，整個產業的那個階段都不顯示', async () => {
      const industry = '相減測試業';
      const [a, b, c] = [
        await newCompany(industry),
        await newCompany(industry),
        await newCompany(industry),
      ];
      const shown = async () => {
        const pages = await Promise.all([a, b, c].map(progress));
        const [first, ...others] = pages.map((page) => page.industry);
        for (const other of others) expect(other).toEqual(first);
        return first!.stats.map(({ phase }) => phase);
      };
      for (let i = 0; i < 5; i++) {
        await add(a, { outcome: 'REJECTED' });
        await add(a, { stage: 'APPLIED' });
      }
      expect(await shown()).toEqual(['APPLICATION', 'INTERVIEW']);
      // b 滿 3 人後有約略的等待時間，但還沒有比例，仍不能推得出來
      for (const company of [b, c, b, b]) {
        await add(company);
        expect(await shown()).toEqual(['APPLICATION']);
      }
      expect((await progress(b)).company).toMatchObject([{ sample: '3-4' }]);
      await add(c);
      expect(await shown()).toEqual(['APPLICATION', 'INTERVIEW']);
    });

    it('同一個信箱的多個帳號只算一人', async () => {
      const company = await newCompany();
      for (const email of [
        'one@example.test',
        'one+a@example.test',
        'one+b+c@example.test',
        'fa.ke@gmail.com',
        'f.ake+x@gmail.com',
        'fake@googlemail.com',
      ]) {
        await add(company, {
          userId: await newUser(true, email),
          salaryTiming: 'JOB_POST',
        });
      }
      expect(await progress(company)).toEqual(NONE);
      // 其他信箱的句點有意義，視為不同人
      for (const email of ['o.ne@example.test', 'two@example.test']) {
        await add(company, { userId: await newUser(true, email) });
      }
      expect((await progress(company)).company).toMatchObject([
        { sample: '3-4' },
      ]);
    });

    it('薪資揭露時機：滿 5 人回答才出現，「還沒說」不算回答', async () => {
      const company = await newCompany();
      for (let i = 0; i < 4; i++) {
        await add(company, { salaryTiming: 'JOB_POST' });
      }
      const userId = await add(company, { salaryTiming: 'NOT_YET' });
      await add(company, { salaryTiming: null });
      expect((await progress(company)).salaryTiming).toBeNull();
      await add(company, {
        userId,
        month: '2025-12',
        stage: 'APPLIED',
        salaryTiming: 'DURING_INTERVIEW',
      });
      expect((await progress(company)).salaryTiming).toEqual({
        sample: '5-9',
        shares: [
          { timing: 'JOB_POST', percent: 80 },
          { timing: 'BEFORE_INTERVIEW', percent: 0 },
          { timing: 'DURING_INTERVIEW', percent: 20 },
          { timing: 'WITH_OFFER', percent: 0 },
        ],
      });
    });

    it('從填寫到計入：審核後才出現，作者一修改就立即消失', async () => {
      const company = await newCompany();
      const tokens: string[] = [];
      const items: ProgressReview['items'] = [];
      for (let i = 0; i < 3; i++) {
        const { token } = await verifiedUser(`flow${i}`);
        tokens.push(token);
        const { id } = await save(token, { companyId: company });
        items.push({ id, version: 1 });
      }
      expect(await progress(company)).toEqual(NONE);
      await reviewed('INCLUDE', ...items);
      const body = await text(`/companies/${company}/progress`);
      expect(JSON.parse(body)).toMatchObject({
        company: [{ sample: '3-4', typicalWait: 'D14' }],
      });
      expect(body).not.toMatch(/\d{4}-\d{2}|userId|version|"id"/);
      await put(tokens[0], items[0].id, {
        companyId: company,
        waitBand: 'D7',
      }).expect(200);
      expect(await progress(company)).toEqual(NONE);
    });
  });
});
