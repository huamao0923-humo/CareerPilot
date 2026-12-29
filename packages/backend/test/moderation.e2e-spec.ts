import type {
  AdminReport,
  AdminSubmission,
  Me,
  ModerationAction,
  MySubmission,
  Paginated,
  SubmissionStatus,
} from '@careerpilot/shared';
import { PostgresQueryRunner } from 'typeorm/driver/postgres/PostgresQueryRunner';
import {
  createCompany,
  createRole,
  interview,
  moderate,
  revealSalaries,
  salary,
  submit,
} from './fixtures';
import { createTestApp, PASSWORD, type TestApp } from './test-app';

const DAY = 24 * 60 * 60 * 1000;

describe('審核與檢舉（e2e）', () => {
  let t: TestApp;
  let companyId: number;
  let moderator: string;
  let moderatorId: number;

  /** 每個測試用自己的作者，解鎖期限才不會互相影響 */
  let authorCount = 0;
  const newAuthor = async () => {
    const { accessToken: token, user } = await t.signup(
      `author${++authorCount}`,
    );
    return { token, id: user.id };
  };
  const newSubmission = async () => {
    const author = await newAuthor();
    const submission = await submit(t, author.token, {
      companyId,
      interview: interview(),
      salary: salary(),
    });
    return { ...submission, author };
  };
  const act = (id: number, action: ModerationAction['action'], note?: string) =>
    t
      .send('post', `/admin/submissions/${id}/actions`, { token: moderator })
      .send({ action, note });
  const logs = (submissionId: number) =>
    t.db.query<
      Array<{ action: string; note: string | null; moderatorId: number }>
    >(
      `SELECT action, note, "moderatorId" FROM moderation_logs
       WHERE "submissionId" = $1 ORDER BY id`,
      [submissionId],
    );
  const accessDays = async (token: string) => {
    const { body } = await t.send('get', '/me', { token }).expect(200);
    const { accessUntil } = body as Me;
    return accessUntil && (Date.parse(accessUntil) - Date.now()) / DAY;
  };
  const publicId = async (id: number, table: 'interview' | 'salary') =>
    (
      await t.db.query<[{ publicId: string }]>(
        `SELECT "publicId" FROM ${table}_reports WHERE "submissionId" = $1`,
        [id],
      )
    )[0].publicId;
  const report = (body: object) =>
    t.send('post', '/reports').send({
      targetType: 'INTERVIEW',
      reason: 'FALSE_INFO',
      detail: '這是測試用的檢舉說明文字',
      ...body,
    });

  beforeAll(async () => {
    t = await createTestApp();
    await createRole(t);
    companyId = await createCompany(t, '測試甲公司');
    const result = await t.signupModerator('moderator');
    moderator = result.accessToken;
    moderatorId = result.user.id;
  });
  beforeEach(() => jest.clearAllMocks());
  afterAll(() => t.app.close());

  it.each<['get' | 'post', string]>([
    ['get', '/admin/submissions'],
    ['post', '/admin/submissions/1/actions'],
    ['get', '/admin/reports'],
    ['post', '/admin/reports/1/resolve'],
  ])('%s %s 只開放給審核員', async (method, path) => {
    const { token } = await newAuthor();
    await t.send(method, path).expect(401);
    const { body } = await t.send(method, path, { token }).expect(403);
    expect(body).toEqual({ statusCode: 403, message: '沒有權限' });
  });

  it('取消審核員身分後，舊的 JWT 立即失去權限', async () => {
    const { accessToken: token, user } = await t.signupModerator('former');
    await t.send('get', '/admin/submissions', { token }).expect(200);
    await t.db.query(`UPDATE users SET role = 'USER' WHERE id = $1`, [user.id]);
    await t.send('get', '/admin/submissions', { token }).expect(403);
  });

  describe('狀態機', () => {
    const reach: Record<SubmissionStatus, ModerationAction['action'][]> = {
      PENDING: [],
      PUBLISHED: ['APPROVE'],
      REJECTED: ['REJECT'],
      HIDDEN: ['APPROVE', 'HIDE'],
    };
    const allowed: Record<
      SubmissionStatus,
      Partial<Record<ModerationAction['action'], SubmissionStatus>>
    > = {
      PENDING: {
        APPROVE: 'PUBLISHED',
        REJECT: 'REJECTED',
        MARK_DISPUTED: 'PENDING',
        REQUEST_CONFIRMATION: 'PENDING',
      },
      PUBLISHED: {
        HIDE: 'HIDDEN',
        MARK_DISPUTED: 'PUBLISHED',
        REQUEST_CONFIRMATION: 'PUBLISHED',
      },
      REJECTED: {},
      HIDDEN: {
        RESTORE: 'PUBLISHED',
        MARK_DISPUTED: 'HIDDEN',
        REQUEST_CONFIRMATION: 'HIDDEN',
      },
    };
    const actions: ModerationAction['action'][] = [
      'APPROVE',
      'REJECT',
      'HIDE',
      'RESTORE',
      'MARK_DISPUTED',
      'CLEAR_DISPUTED',
      'REQUEST_CONFIRMATION',
    ];

    it.each(Object.keys(reach) as SubmissionStatus[])(
      '%s 只接受合法的動作，且只有成功的動作留下紀錄',
      async (status) => {
        for (const action of actions) {
          const { id } = await newSubmission();
          for (const step of reach[status]) {
            await moderate(t, moderator, id, step, '前置動作');
          }
          const before = await logs(id);
          const { status: code, body } = await act(id, action, '測試說明');
          const next = allowed[status][action];
          expect([action, code]).toEqual([action, next ? 200 : 409]);
          if (next) expect((body as AdminSubmission).status).toBe(next);
          expect((await logs(id)).slice(before.length)).toEqual(
            next ? [{ action, note: '測試說明', moderatorId }] : [],
          );
        }
      },
      60_000,
    );

    it('爭議標註不能重複設定或取消', async () => {
      const { id } = await newSubmission();
      expect(
        (await moderate(t, moderator, id, 'MARK_DISPUTED', '說明')).disputed,
      ).toBe(true);
      await act(id, 'MARK_DISPUTED', '說明').expect(409);
      expect(
        (await moderate(t, moderator, id, 'CLEAR_DISPUTED')).disputed,
      ).toBe(false);
      await act(id, 'CLEAR_DISPUTED').expect(409);
    });

    it.each(['REJECT', 'HIDE', 'MARK_DISPUTED', 'REQUEST_CONFIRMATION'])(
      '%s 必須填寫說明',
      async (action) => {
        const { id } = await newSubmission();
        await act(id, action as ModerationAction['action']).expect(400);
        await act(id, action as ModerationAction['action'], '  ').expect(400);
        expect(await logs(id)).toEqual([]);
      },
    );

    it('拒絕過長的說明、不存在的動作與投稿', async () => {
      const { id } = await newSubmission();
      await act(id, 'REJECT', '字'.repeat(501)).expect(400);
      await act(id, 'DELETE' as 'HIDE').expect(400);
      await act(2_000_000_000, 'APPROVE').expect(404);
    });

    it('作者看得到退回或下架的原因，恢復後清除，公開月份不變', async () => {
      const { id, author } = await newSubmission();
      const publishedAt = async () =>
        (
          await t.db.query<[{ publishedAt: Date }]>(
            `SELECT "publishedAt" FROM submissions WHERE id = $1`,
            [id],
          )
        )[0].publishedAt;
      const note = async () => {
        const { body } = await t
          .send('get', '/me/submissions', { token: author.token })
          .expect(200);
        return (body as MySubmission[])[0].moderationNote;
      };
      await moderate(t, moderator, id, 'APPROVE');
      const original = await publishedAt();
      await moderate(t, moderator, id, 'HIDE', '下架原因');
      expect(await note()).toBe('下架原因');
      await moderate(t, moderator, id, 'RESTORE');
      expect(await note()).toBeNull();
      expect(await publishedAt()).toEqual(original);
    });
  });

  describe('解鎖天數', () => {
    it('同時多次通過同一篇，只成功一次、只給 14 天', async () => {
      const { id, author } = await newSubmission();
      expect(await accessDays(author.token)).toBeNull();
      const results = await Promise.all(
        Array.from({ length: 8 }, () => act(id, 'APPROVE')),
      );
      expect(results.map(({ status }) => status).sort()).toEqual([
        200,
        ...Array<number>(7).fill(409),
      ]);
      expect(await accessDays(author.token)).toBeCloseTo(14, 1);
      expect(await logs(id)).toHaveLength(1);

      await moderate(t, moderator, id, 'HIDE', '下架');
      await moderate(t, moderator, id, 'RESTORE');
      expect(await accessDays(author.token)).toBeCloseTo(14, 1);
    });

    it('同時通過同一作者的兩篇，累加為 28 天；已過期則從現在起算', async () => {
      const { id, author } = await newSubmission();
      const second = await submit(t, author.token, {
        companyId,
        salary: salary(),
      });
      await t.db.query(
        `UPDATE users SET "accessUntil" = now() - interval '30 days' WHERE id = $1`,
        [author.id],
      );
      await Promise.all(
        [id, second.id].map((each) => moderate(t, moderator, each, 'APPROVE')),
      );
      expect(await accessDays(author.token)).toBeCloseTo(28, 1);
    });

    it('免費開放期間通過的投稿，14 天從開放結束後起算並照常累加', async () => {
      const { id, author } = await newSubmission();
      const second = await submit(t, author.token, {
        companyId,
        salary: salary(),
      });
      const stored = async () => {
        const [{ accessUntil }] = await t.db.query<[{ accessUntil: Date }]>(
          'SELECT "accessUntil" FROM users WHERE id = $1',
          [author.id],
        );
        return accessUntil.toISOString();
      };
      process.env.OPEN_ACCESS_UNTIL = '2999-12-01';
      try {
        await moderate(t, moderator, id, 'APPROVE');
        expect(await stored()).toBe('2999-12-15T15:59:59.000Z');
        await moderate(t, moderator, second.id, 'APPROVE');
        expect(await stored()).toBe('2999-12-29T15:59:59.000Z');
      } finally {
        process.env.OPEN_ACCESS_UNTIL = '';
      }
    });

    it('退回不給天數', async () => {
      const { id, author } = await newSubmission();
      await moderate(t, moderator, id, 'REJECT', '退回原因');
      expect(await accessDays(author.token)).toBeNull();
    });

    it('紀錄寫入失敗時，狀態與天數一起復原', async () => {
      const { id, author } = await newSubmission();
      await t.db.query(
        `ALTER TABLE moderation_logs ADD CONSTRAINT test_block CHECK (false) NOT VALID`,
      );
      const silence = jest.spyOn(process.stderr, 'write').mockReturnValue(true);
      await act(id, 'APPROVE').expect(500);
      silence.mockRestore();
      await t.db.query(
        `ALTER TABLE moderation_logs DROP CONSTRAINT test_block`,
      );
      expect(await accessDays(author.token)).toBeNull();
      expect((await moderate(t, moderator, id, 'APPROVE')).status).toBe(
        'PUBLISHED',
      );
    });
  });

  it('請作者確認：寄信、作者確認、再次要求會重新等待', async () => {
    const { id, author } = await newSubmission();
    const confirm = (token: string) =>
      t.send('post', `/me/submissions/${id}/confirm`, { token });
    await confirm(author.token).expect(409);

    const requested = await moderate(
      t,
      moderator,
      id,
      'REQUEST_CONFIRMATION',
      '請確認月份',
    );
    expect(requested).toMatchObject({
      needsConfirmation: true,
      authorConfirmedAt: null,
    });
    expect(t.mail.sendConfirmationRequest.mock.calls).toEqual([
      [
        `author${authorCount}@example.test`,
        `暱稱author${authorCount}`,
        '請確認月份',
      ],
    ]);

    const { token: stranger } = await newAuthor();
    await confirm(stranger).expect(404);
    const { body } = await confirm(author.token).expect(200);
    expect((body as MySubmission).needsConfirmation).toBe(false);
    await confirm(author.token).expect(409);

    t.mail.sendConfirmationRequest.mockRejectedValueOnce(new Error('offline'));
    const silence = jest.spyOn(process.stderr, 'write').mockReturnValue(true);
    const again = await moderate(
      t,
      moderator,
      id,
      'REQUEST_CONFIRMATION',
      '再次確認',
    );
    silence.mockRestore();
    expect(again.needsConfirmation).toBe(true);
  });

  describe('檢舉', () => {
    it('免登入可檢舉已公開的面試與薪資，不會自動下架', async () => {
      const { id } = await newSubmission();
      await moderate(t, moderator, id, 'APPROVE');
      await revealSalaries(t);
      for (const [targetType, table] of [
        ['INTERVIEW', 'interview'],
        ['SALARY', 'salary'],
      ] as const) {
        const { body } = await report({
          targetType,
          publicId: await publicId(id, table),
          contactEmail: 'reporter@example.test',
        }).expect(201);
        expect(body).toEqual({ received: true });
      }
      const { body } = await t
        .send('get', '/admin/reports?status=OPEN', { token: moderator })
        .expect(200);
      const reports = (body as Paginated<AdminReport>).data.filter(
        ({ submission }) => submission?.id === id,
      );
      expect(reports.map(({ targetType }) => targetType)).toEqual([
        'INTERVIEW',
        'SALARY',
      ]);
      expect(reports[0]).toMatchObject({
        reason: 'FALSE_INFO',
        contactEmail: 'reporter@example.test',
        status: 'OPEN',
        resolution: null,
        submission: { status: 'PUBLISHED', openReports: 2 },
        qaPost: null,
      });
    });

    it('不存在、未公開、已下架與類型不符，回應完全相同', async () => {
      const pending = await newSubmission();
      const hidden = await newSubmission();
      await moderate(t, moderator, hidden.id, 'APPROVE');
      const visible = await newSubmission();
      await moderate(t, moderator, visible.id, 'APPROVE');
      await moderate(t, moderator, hidden.id, 'HIDE', '下架');
      const ids = [
        '00000000-0000-4000-8000-000000000000',
        await publicId(pending.id, 'interview'),
        await publicId(hidden.id, 'interview'),
        await publicId(visible.id, 'salary'),
      ];
      for (const id of ids) {
        const { body } = await report({ publicId: id }).expect(404);
        expect(body).toEqual({ statusCode: 404, message: '找不到這則內容' });
      }
    });

    it.each([
      { publicId: 'not-a-uuid' },
      { detail: '太短' },
      { reason: 'NOPE' },
      { targetType: 'USER' },
      { contactEmail: 'not-an-email' },
    ])('拒絕不合法的檢舉 %o', (override) =>
      report({
        publicId: '00000000-0000-4000-8000-000000000000',
        ...override,
      }).expect(400),
    );

    it('結案只能一次，並寫入紀錄', async () => {
      const { id } = await newSubmission();
      await moderate(t, moderator, id, 'APPROVE');
      await report({ publicId: await publicId(id, 'interview') }).expect(201);
      const [{ id: reportId }] = await t.db.query<[{ id: number }]>(
        `SELECT id FROM content_reports WHERE "submissionId" = $1`,
        [id],
      );
      const resolve = (resolution: string, target = reportId) =>
        t
          .send('post', `/admin/reports/${target}/resolve`, {
            token: moderator,
          })
          .send({ resolution });
      await resolve('').expect(400);
      await resolve('處理結果', 2_000_000_000).expect(404);
      const results = await Promise.all(
        [1, 2, 3].map(() => resolve('查無問題')),
      );
      expect(results.map(({ status }) => status).sort()).toEqual([
        200, 409, 409,
      ]);
      expect(results.find(({ status }) => status === 200)?.body).toMatchObject({
        id: reportId,
        status: 'RESOLVED',
        resolution: '查無問題',
        submission: { id, status: 'PUBLISHED', openReports: 0 },
      });
      expect((await logs(id)).map(({ action }) => action)).toEqual([
        'APPROVE',
        'RESOLVE_REPORT',
      ]);
    });

    it('檢舉限流比全站嚴格', async () => {
      const attempt = () =>
        t.send('post', '/reports', { ip: '203.0.113.7' }).send({});
      for (let i = 0; i < 10; i++) await attempt().expect(400);
      await attempt().expect(429);
    });
  });

  it('審核列表：待審先到先審，不含 Email，查詢次數與筆數無關', async () => {
    const { author, ...first } = await newSubmission();
    await submit(t, author.token, {
      newCompanyName: '測試新增公司',
      salary: salary(),
    });
    const list = async (query: string) => {
      const res = await t
        .send('get', `/admin/submissions?${query}`, { token: moderator })
        .expect(200);
      expect(res.text).not.toContain('example.test');
      return res.body as Paginated<AdminSubmission>;
    };
    const { data } = await list('status=PENDING&limit=50');
    expect(data.every(({ status }) => status === 'PENDING')).toBe(true);
    expect(data.map(({ id }) => id)).toEqual(
      data.map(({ id }) => id).sort((a, b) => a - b),
    );
    expect(data.at(-1)).toMatchObject({
      isNewCompany: true,
      company: { name: '測試新增公司' },
      authorSubmissionCount: 2,
    });
    expect(data.at(-2)).toEqual({
      ...first,
      isNewCompany: false,
      city: null,
      authorConfirmedAt: null,
      openReports: 0,
      authorSubmissionCount: 2,
      authorSuspended: false,
    });
    await t
      .send('get', '/admin/submissions?status=NOPE', { token: moderator })
      .expect(400);

    const query = jest.spyOn(PostgresQueryRunner.prototype, 'query');
    const countQueries = async (path: string) => {
      query.mockClear();
      await t.send('get', path, { token: moderator }).expect(200);
      return query.mock.calls.length;
    };
    for (const path of ['/admin/submissions', '/admin/reports']) {
      const one = await countQueries(`${path}?limit=1`);
      expect(one).toBeGreaterThan(0);
      // 筆數等於 limit 才會多一次總數查詢，所以容許差一次
      expect(
        Math.abs((await countQueries(`${path}?limit=50`)) - one),
      ).toBeLessThanOrEqual(1);
    }
    query.mockRestore();
  });

  it('作者刪除投稿後重新投稿，投稿總數不會歸零', async () => {
    const { id, author } = await newSubmission();
    await t
      .send('delete', `/me/submissions/${id}`, { token: author.token })
      .expect(204);
    const again = await submit(t, author.token, {
      companyId,
      salary: salary(),
    });
    expect(
      (await moderate(t, moderator, again.id, 'APPROVE')).authorSubmissionCount,
    ).toBe(2);
  });

  it('審核進行中刪除帳號，會等審核完成而不會互相鎖死', async () => {
    const { id, author } = await newSubmission();
    const review = t.db.createQueryRunner();
    try {
      await review.startTransaction();
      await review.query('SELECT 1 FROM submissions WHERE id = $1 FOR UPDATE', [
        id,
      ]);
      const deletion = t
        .send('delete', '/me', { token: author.token })
        .send({ password: PASSWORD })
        .then(({ status }) => status);
      const deadline = Date.now() + 5000;
      const blocked = () =>
        t.db.query<unknown[]>(
          `SELECT 1 FROM pg_stat_activity
           WHERE datname = current_database() AND wait_event_type = 'Lock'`,
        );
      while ((await blocked()).length === 0) {
        if (Date.now() > deadline) throw new Error('刪除沒有等待審核');
      }
      // 與通過投稿相同：鎖住投稿後才更新作者
      await review.query(
        'UPDATE users SET "accessUntil" = now() WHERE id = $1',
        [author.id],
      );
      await review.commitTransaction();
      expect(await deletion).toBe(204);
    } finally {
      await review.release();
    }
  });

  it('刪除投稿後，檢舉一併刪除，審核紀錄保留但不再連結', async () => {
    const { id, author } = await newSubmission();
    await moderate(t, moderator, id, 'APPROVE');
    await revealSalaries(t);
    await report({
      publicId: await publicId(id, 'salary'),
      targetType: 'SALARY',
    }).expect(201);
    const count = async (table: string) =>
      (
        await t.db.query<[{ count: number }]>(
          `SELECT count(*)::int AS count FROM ${table}`,
        )
      )[0].count;
    const [reports, logCount] = [
      await count('content_reports'),
      await count('moderation_logs'),
    ];
    await t
      .send('delete', `/me/submissions/${id}`, { token: author.token })
      .expect(204);
    expect(await count('content_reports')).toBe(reports - 1);
    expect(await count('moderation_logs')).toBe(logCount);
    expect(await logs(id)).toEqual([]);
  });
});
