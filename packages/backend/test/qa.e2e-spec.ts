import type {
  AdminQaPost,
  AdminReport,
  CreateAnswer,
  MyQaPost,
  Paginated,
  QaAction,
  RoleQa,
  SubmissionStatus,
} from '@careerpilot/shared';
import { PostgresQueryRunner } from 'typeorm/driver/postgres/PostgresQueryRunner';
import {
  createCompany,
  createRole,
  ROLE_SLUG,
  untilBlocked,
  withTransaction,
} from './fixtures';
import { createTestApp, PASSWORD, type TestApp } from './test-app';

const OTHER_SLUG = 'other-test-role';
const PRACTICE = ['練習題甲：你會怎麼做？', '練習題乙：請舉例'];
const ANSWER = '這是一段測試用的回答內容';

describe('職務問答（e2e）', () => {
  let t: TestApp;
  let moderator: string;
  let moderatorId: number;
  let userCount = 0;

  const newUser = async () => {
    const { accessToken: token, user } = await t.signup(`qa${++userCount}`);
    return { token, id: user.id };
  };
  const postQuestion = (token: string, body: unknown, slug = ROLE_SLUG) =>
    t.send('post', `/roles/${slug}/questions`, { token }).send({ body });
  const postAnswer = (
    token: string,
    override: Partial<CreateAnswer>,
    slug = ROLE_SLUG,
  ) =>
    t
      .send('post', `/roles/${slug}/answers`, { token })
      .send({ body: ANSWER, workedInRole: false, ...override });
  const ask = async (token: string, body = '測試提問：工作內容是什麼？') =>
    (await postQuestion(token, body).expect(201)).body as MyQaPost;
  const answer = async (token: string, override: Partial<CreateAnswer>) =>
    (await postAnswer(token, override).expect(201)).body as MyQaPost;
  const act = (id: number, action: QaAction['action'], note?: string) =>
    t
      .send('post', `/admin/qa/${id}/actions`, { token: moderator })
      .send({ action, note });
  const approve = async (id: number) => {
    await act(id, 'APPROVE').expect(200);
  };
  const publicId = async (id: number) =>
    (
      await t.db.query<[{ publicId: string }]>(
        'SELECT "publicId" FROM qa_posts WHERE id = $1',
        [id],
      )
    )[0].publicId;
  const publishedQuestion = async (token: string, body?: string) => {
    const { id } = await ask(token, body);
    await approve(id);
    return { id, publicId: await publicId(id) };
  };
  const page = async (query = '', slug = ROLE_SLUG) =>
    (await t.send('get', `/roles/${slug}/qa?${query}`).expect(200))
      .body as RoleQa;
  const mine = async (token: string) =>
    (await t.send('get', '/me/qa', { token }).expect(200)).body as MyQaPost[];
  const queue = async (query = '') => {
    const res = await t
      .send('get', `/admin/qa?limit=50&${query}`, { token: moderator })
      .expect(200);
    expect(res.text).not.toMatch(/example\.test|暱稱|userId|publicId/);
    return res.body as Paginated<AdminQaPost>;
  };
  const report = (
    targetType: 'QUESTION' | 'ANSWER' | 'INTERVIEW',
    id: string,
  ) =>
    t.send('post', '/reports').send({
      targetType,
      publicId: id,
      reason: 'OTHER',
      detail: '這是測試用的檢舉說明文字',
    });
  /** 直接寫入已核可的面試準備；匯入與審核由編輯內容的測試負責 */
  const setPractice = async (
    questions: string[],
    status = 'PUBLISHED',
    slug = ROLE_SLUG,
  ) => {
    await t.db.query(
      `INSERT INTO editorial_items (kind, "itemKey", "roleSlugs", payload, "contentHash", status)
       VALUES ('ROLE_PREP', $1::varchar, ARRAY[$1::text], $2, repeat('0', 64), $3)
       ON CONFLICT (kind, "itemKey") DO UPDATE SET payload = $2, status = $3`,
      [
        slug,
        JSON.stringify({
          overview: '虛構',
          interviewFocus: '虛構',
          questions: questions.map((question) => ({ question, tests: '虛構' })),
          prep: ['虛構'],
          writtenAt: '2026-01-01',
        }),
        status,
      ],
    );
  };

  beforeAll(async () => {
    t = await createTestApp();
    await createRole(t);
    await createRole(t, OTHER_SLUG);
    await setPractice(PRACTICE);
    const result = await t.signupModerator('moderator');
    moderator = result.accessToken;
    moderatorId = result.user.id;
  });
  beforeEach(() => t.db.query('DELETE FROM qa_posts'));
  afterAll(() => t.app.close());

  it('讀取免登入；提問、回答與自己的清單需登入', async () => {
    expect(await page()).toEqual({
      practice: [],
      questions: {
        data: [],
        meta: { total: 0, page: 1, limit: 20, lastPage: 1 },
      },
      acceptingQuestions: true,
    });
    for (const slug of ['no-such-role', '%00']) {
      await t.send('get', `/roles/${slug}/qa`).expect(404);
    }
    await t.send('get', `/roles/${ROLE_SLUG}/qa?limit=51`).expect(400);
    await t.send('post', `/roles/${ROLE_SLUG}/questions`).expect(401);
    await t.send('post', `/roles/${ROLE_SLUG}/answers`).expect(401);
    await t.send('get', '/me/qa').expect(401);
    await t.send('delete', '/me/qa/1').expect(401);
  });

  it('先審後上：提問與回答核可後才公開，只含合約欄位', async () => {
    const asker = await newUser();
    const helper = await newUser();
    const question = await ask(asker.token, ' 測試提問：會用到什麼工具？ ');
    expect(question).toEqual({
      id: expect.any(Number) as number,
      kind: 'QUESTION',
      role: { slug: ROLE_SLUG, name: '測試職務 test-role' },
      body: '測試提問：會用到什麼工具？',
      question: null,
      workedInRole: false,
      yearsBand: null,
      status: 'PENDING',
      moderationNote: null,
      createdAt: expect.any(String) as string,
      answersByOthers: 0,
    });
    expect((await page()).questions.meta.total).toBe(0);
    // 未公開的提問不能回答
    const questionId = await publicId(question.id);
    await postAnswer(helper.token, { questionId }).expect(400);
    await approve(question.id);

    const reply = await answer(helper.token, {
      questionId,
      workedInRole: true,
      yearsBand: '3-5',
    });
    expect(reply).toMatchObject({
      kind: 'ANSWER',
      question: '測試提問：會用到什麼工具？',
      status: 'PENDING',
    });
    const practice = await answer(helper.token, {
      practiceQuestion: PRACTICE[1],
    });
    expect(practice).toMatchObject({
      question: PRACTICE[1],
      workedInRole: false,
      yearsBand: null,
    });
    const month = expect.stringMatching(/^\d{4}-\d{2}$/) as string;
    const published = {
      publicId: questionId,
      body: '測試提問：會用到什麼工具？',
      publishedMonth: month,
    };
    const before = await page();
    expect(before.questions.data).toEqual([{ ...published, answers: [] }]);
    expect(before.practice).toEqual([]);

    await approve(reply.id);
    await approve(practice.id);
    const { text } = await t
      .send('get', `/roles/${ROLE_SLUG}/qa`, { token: helper.token })
      .expect(200);
    expect(JSON.parse(text)).toEqual({
      practice: [
        {
          question: PRACTICE[1],
          answers: [
            {
              publicId: await publicId(practice.id),
              body: ANSWER,
              workedInRole: false,
              yearsBand: null,
              publishedMonth: month,
            },
          ],
        },
      ],
      questions: {
        data: [
          {
            ...published,
            answers: [
              {
                publicId: await publicId(reply.id),
                body: ANSWER,
                workedInRole: true,
                yearsBand: '3-5',
                publishedMonth: month,
              },
            ],
          },
        ],
        meta: { total: 1, page: 1, limit: 20, lastPage: 1 },
      },
      acceptingQuestions: true,
    });
    expect(text).not.toMatch(
      /暱稱|example\.test|userId|author|"id"|\d{4}-\d{2}-\d{2}/i,
    );
    // 別的職務看不到
    expect((await page('', OTHER_SLUG)).questions.meta.total).toBe(0);
  });

  it('依月份由新到舊，同月份依亂數 publicId，並可分頁', async () => {
    const { token } = await newUser();
    const uuid = (n: number) => `00000000-0000-4000-8000-00000000000${n}`;
    const first = await publishedQuestion(token);
    const posts: Array<[number, string, number]> = [];
    for (const [day, n] of [
      ['2026-02-01', 3],
      ['2026-02-20', 5],
      ['2026-02-10', 1],
    ] as Array<[string, number]>) {
      posts.push([(await publishedQuestion(token)).id, day, n]);
      const reply = await answer(token, { questionId: first.publicId });
      await approve(reply.id);
      posts.push([reply.id, day, n + 1]);
    }
    // 台灣時間 3 月 1 日
    posts.push([first.id, '2026-02-28T17:00:00Z', 9]);
    for (const [id, publishedAt, n] of posts) {
      await t.db.query(
        `UPDATE qa_posts SET "publishedAt" = $2, "publicId" = $3 WHERE id = $1`,
        [id, publishedAt, uuid(n)],
      );
    }
    const order = (items: Array<{ publicId: string }>) =>
      items.map((item) => Number(item.publicId.at(-1)));
    const { questions } = await page();
    expect(order(questions.data)).toEqual([9, 1, 3, 5]);
    expect(questions.data[0].publishedMonth).toBe('2026-03');
    expect(order(questions.data[0].answers)).toEqual([2, 4, 6]);

    const second = (await page('limit=3&page=2')).questions;
    expect(second.meta).toEqual({ total: 4, page: 2, limit: 3, lastPage: 2 });
    expect(order(second.data)).toEqual([5]);
  });

  it('拒絕不合法的提問與回答', async () => {
    const { token } = await newUser();
    const { publicId: questionId } = await publishedQuestion(token);
    for (const [body, message] of [
      ['  四個字  ', '提問需為 5 到 100 字'],
      ['字'.repeat(101), '提問需為 5 到 100 字'],
      ['第一行內容\n第二行內容', '提問不可換行'],
      [
        '請看 https://example.test/a',
        '提問不可包含網址或 Email，請刪除後再送出',
      ],
      ['請看example.com的介紹', '提問不可包含網址或 Email，請刪除後再送出'],
    ]) {
      const res = await postQuestion(token, body).expect(400);
      expect(res.body).toEqual({ statusCode: 400, message: [message] });
    }
    await postQuestion(token, undefined).expect(400);
    await postQuestion(token, { $ne: '' }).expect(400);
    await postQuestion(token, '合法的測試提問', 'no-such-role').expect(404);

    const cases: Array<[Partial<CreateAnswer>, string]> = [
      [{}, '請選擇一則提問或一題練習題'],
      [
        { questionId, practiceQuestion: PRACTICE[0] },
        '請選擇一則提問或一題練習題',
      ],
      [{ questionId, body: '字'.repeat(9) }, '回答需為 10 到 300 字'],
      [{ questionId, body: '字'.repeat(301) }, '回答需為 10 到 300 字'],
      [
        { questionId, body: `${ANSWER} www.example.test` },
        '回答不可包含網址或 Email，請刪除後再送出',
      ],
      [{ questionId, yearsBand: '1-3' }, '擔任過這個職稱才能填寫年資'],
      [
        { questionId, workedInRole: true, yearsBand: '2' as '1-3' },
        '年資選項不正確',
      ],
      [{ questionId: 'not-a-uuid' }, '找不到這則提問'],
      [
        { questionId: '00000000-0000-4000-8000-000000000000' },
        '找不到這則提問',
      ],
      [
        { practiceQuestion: '不存在的練習題' },
        '這一題已經更新或下架，請重新整理',
      ],
      [
        { practiceQuestion: PRACTICE[0].slice(0, 5) },
        '這一題已經更新或下架，請重新整理',
      ],
      [{ practiceQuestion: '題\0目' }, '找不到這一題'],
    ];
    for (const [override, message] of cases) {
      const res = await postAnswer(token, override).expect(400);
      expect(res.body).toEqual({ statusCode: 400, message: [message] });
    }
    await postAnswer(token, {
      questionId,
      workedInRole: undefined,
    }).expect(400);
    // 別的職務的提問與練習題
    await postAnswer(token, { questionId }, OTHER_SLUG).expect(400);
    await postAnswer(
      token,
      { practiceQuestion: PRACTICE[0] },
      OTHER_SLUG,
    ).expect(400);
    // 回答不能當成提問來回答
    const reply = await answer(token, { questionId });
    await approve(reply.id);
    await postAnswer(token, { questionId: await publicId(reply.id) }).expect(
      400,
    );
    expect(await mine(token)).toHaveLength(2);
  });

  it('回答可以換行，字數上下限都接受', async () => {
    const { token } = await newUser();
    await ask(token, '五個字提問');
    await ask(token, '字'.repeat(100));
    for (const body of [
      '字'.repeat(10),
      '字'.repeat(300),
      `${ANSWER}\n第二行`,
    ]) {
      expect(
        (await answer(token, { practiceQuestion: PRACTICE[0], body })).body,
      ).toBe(body);
    }
  });

  describe('提問與練習題不再公開時', () => {
    it('提問下架，底下的回答一起隱藏也不能檢舉；恢復後重新公開', async () => {
      const asker = await newUser();
      const helper = await newUser();
      const question = await publishedQuestion(asker.token);
      const reply = await answer(helper.token, {
        questionId: question.publicId,
      });
      await approve(reply.id);
      const replyId = await publicId(reply.id);
      const visible = async () =>
        (await t.send('get', `/roles/${ROLE_SLUG}/qa`).expect(200)).text;

      await report('ANSWER', replyId).expect(201);
      await act(question.id, 'HIDE', '下架原因').expect(200);
      expect(await visible()).not.toContain(ANSWER);
      await report('ANSWER', replyId).expect(404);
      await report('QUESTION', question.publicId).expect(404);
      await postAnswer(helper.token, {
        questionId: question.publicId,
      }).expect(400);
      // 作者仍看得到自己的回答
      expect(await mine(helper.token)).toMatchObject([
        { id: reply.id, status: 'PUBLISHED' },
      ]);

      await act(question.id, 'RESTORE').expect(200);
      expect(await visible()).toContain(ANSWER);
    });

    it('練習題改寫、下架或重新待審後，對應的回答不再公開', async () => {
      const { token } = await newUser();
      const posts = [
        await answer(token, { practiceQuestion: PRACTICE[0] }),
        await answer(token, { practiceQuestion: PRACTICE[1] }),
      ];
      for (const { id } of posts) await approve(id);
      const first = await publicId(posts[0].id);
      const shown = async () =>
        (await page()).practice.map(({ question }) => question);
      expect(await shown()).toEqual(PRACTICE);
      try {
        await setPractice(['改寫後的練習題甲', PRACTICE[1]]);
        expect(await shown()).toEqual([PRACTICE[1]]);
        await report('ANSWER', first).expect(404);
        for (const status of ['PENDING', 'WITHDRAWN']) {
          await setPractice(PRACTICE, status);
          expect(await shown()).toEqual([]);
          await report('ANSWER', first).expect(404);
          await postAnswer(token, { practiceQuestion: PRACTICE[0] }).expect(
            400,
          );
        }
        // 同樣的題目出現在別的職務，也不會讓這裡的回答公開
        await setPractice(PRACTICE, 'PUBLISHED', OTHER_SLUG);
        expect(await shown()).toEqual([]);
        await report('ANSWER', first).expect(404);
        expect((await page('', OTHER_SLUG)).practice).toEqual([]);
        expect((await mine(token)).map(({ question }) => question)).toEqual(
          [...PRACTICE].reverse(),
        );
      } finally {
        await setPractice(PRACTICE);
        await t.db.query(`DELETE FROM editorial_items WHERE "itemKey" = $1`, [
          OTHER_SLUG,
        ]);
      }
      expect(await shown()).toEqual(PRACTICE);
      await report('ANSWER', first).expect(201);
    });
  });

  describe('收件上限', () => {
    afterEach(() => {
      process.env.QA_DAILY_QUESTIONS = '';
    });

    it('每人待審的提問最多 3 則、回答最多 10 則，審核後可再送出', async () => {
      const { token } = await newUser();
      const asked = await Promise.all(
        Array.from({ length: 5 }, () =>
          postQuestion(token, '測試提問：同時送出很多則'),
        ),
      );
      expect(asked.map(({ status }) => status).sort()).toEqual([
        201, 201, 201, 409, 409,
      ]);
      const answered = await Promise.all(
        Array.from({ length: 12 }, () =>
          postAnswer(token, { practiceQuestion: PRACTICE[0] }),
        ),
      );
      expect(answered.map(({ status }) => status).sort()).toEqual([
        ...Array<number>(10).fill(201),
        409,
        409,
      ]);
      const posts = await mine(token);
      for (const kind of ['QUESTION', 'ANSWER']) {
        const { id } = posts.find((post) => post.kind === kind)!;
        await act(id, 'REJECT', '退回').expect(200);
      }
      await ask(token);
      await answer(token, { practiceQuestion: PRACTICE[0] });
      await postQuestion(token, '測試提問：第五則').expect(409);
    });

    it('當天的提問達到上限就暫停，已審核與已退回的也算；回答不受影響', async () => {
      process.env.QA_DAILY_QUESTIONS = '2';
      const [a, b, c] = [await newUser(), await newUser(), await newUser()];
      const { id } = await ask(a.token);
      await act(id, 'REJECT', '退回').expect(200);
      expect((await page()).acceptingQuestions).toBe(true);
      const results = await Promise.all(
        [a, b, c].map(({ token }) =>
          postQuestion(token, '測試提問：同時搶最後一個名額'),
        ),
      );
      expect(results.map(({ status }) => status).sort()).toEqual([
        201, 409, 409,
      ]);
      expect(results.find(({ status }) => status === 409)!.body).toEqual({
        statusCode: 409,
        message: '提問已達收件上限，目前暫停收新的提問',
      });
      expect((await page()).acceptingQuestions).toBe(false);
      await answer(c.token, { practiceQuestion: PRACTICE[0] });
    });

    it('換日以台灣時間計算；昨天的提問還在待審也會暫停', async () => {
      process.env.QA_DAILY_QUESTIONS = '1';
      const { token } = await newUser();
      const { id } = await ask(token);
      const accepting = async () => (await page()).acceptingQuestions;
      const setCreated = (offset: string) =>
        t.db.query(
          `UPDATE qa_posts SET "createdAt" =
             date_trunc('day', now() AT TIME ZONE 'Asia/Taipei') AT TIME ZONE 'Asia/Taipei' + $2::interval
           WHERE id = $1`,
          [id, offset],
        );
      await setCreated('-1 second');
      expect(await accepting()).toBe(false);
      await approve(id);
      expect(await accepting()).toBe(true);
      await setCreated('0 second');
      expect(await accepting()).toBe(false);
    });

    it('設為 0 時關閉提問', async () => {
      process.env.QA_DAILY_QUESTIONS = '0';
      const { token } = await newUser();
      expect((await page()).acceptingQuestions).toBe(false);
      await postQuestion(token, '測試提問：關閉時送出').expect(409);
    });
  });

  describe('我的問答', () => {
    it('提問附上別人已公開的回答數；別人不能刪除', async () => {
      const asker = await newUser();
      const helper = await newUser();
      const question = await publishedQuestion(asker.token);
      const { publicId: questionId } = question;
      for (const token of [asker.token, helper.token]) {
        await approve((await answer(token, { questionId })).id);
      }
      // 待審的回答不算
      await answer(helper.token, { questionId });
      const own = await mine(asker.token);
      expect(
        own.map(({ kind, answersByOthers }) => [kind, answersByOthers]),
      ).toEqual([
        ['ANSWER', 0],
        ['QUESTION', 1],
      ]);

      for (const as of [helper.token, moderator]) {
        const bodies = [];
        for (const id of [question.id, 2_000_000_000]) {
          const res = await t
            .send('delete', `/me/qa/${id}`, { token: as })
            .expect(404);
          bodies.push(res.body);
        }
        expect(bodies[0]).toEqual(bodies[1]);
      }
      expect(await mine(asker.token)).toEqual(own);
    });

    it('刪除提問會連同回答、檢舉一起刪除，審核紀錄保留但不再連結', async () => {
      const asker = await newUser();
      const helper = await newUser();
      const question = await publishedQuestion(asker.token);
      const reply = await answer(helper.token, {
        questionId: question.publicId,
      });
      await approve(reply.id);
      await report('ANSWER', await publicId(reply.id)).expect(201);
      const count = async (sql: string) =>
        (await t.db.query<[{ count: number }]>(sql))[0].count;
      const logs = () => count('SELECT count(*)::int FROM moderation_logs');
      const before = await logs();
      await t
        .send('delete', `/me/qa/${question.id}`, { token: asker.token })
        .expect(204);
      expect(await mine(helper.token)).toEqual([]);
      expect(await count('SELECT count(*)::int FROM qa_posts')).toBe(0);
      expect(
        await count(
          'SELECT count(*)::int FROM content_reports WHERE "qaPostId" IS NOT NULL',
        ),
      ).toBe(0);
      expect(await logs()).toBe(before);
    });

    it('刪除帳號後，提問、回答與底下別人的回答都刪除', async () => {
      const leaving = await newUser();
      const other = await newUser();
      const own = await publishedQuestion(leaving.token);
      const others = await publishedQuestion(other.token);
      await approve(
        (await answer(other.token, { questionId: own.publicId })).id,
      );
      await approve(
        (await answer(leaving.token, { questionId: others.publicId })).id,
      );
      await answer(leaving.token, { practiceQuestion: PRACTICE[0] });
      await t
        .send('delete', '/me', { token: leaving.token })
        .send({ password: PASSWORD })
        .expect(204);
      expect(await t.db.query('SELECT id FROM qa_posts')).toEqual([
        { id: others.id },
      ]);
    });
  });

  describe('審核', () => {
    it('只開放給審核員', async () => {
      const { token } = await newUser();
      for (const [method, path] of [
        ['get', '/admin/qa'],
        ['post', '/admin/qa/1/actions'],
      ] as const) {
        await t.send(method, path).expect(401);
        await t.send(method, path, { token }).expect(403);
      }
    });

    it('清單可篩選，待審的先到先審，附上作者送過的總數', async () => {
      const { token } = await newUser();
      const question = await publishedQuestion(token);
      const pending = [
        await ask(token),
        await answer(token, { practiceQuestion: PRACTICE[0] }),
      ];
      const { data } = await queue('status=PENDING');
      expect(data.map(({ id }) => id)).toEqual(pending.map(({ id }) => id));
      const { answersByOthers, ...expected } = pending[1];
      expect(answersByOthers).toBe(0);
      expect(data[1]).toEqual({
        ...expected,
        openReports: 0,
        authorPostCount: 3,
        authorSuspended: false,
      });
      expect((await queue()).data.map(({ id }) => id)).toEqual([
        pending[1].id,
        pending[0].id,
        question.id,
      ]);
      expect((await queue('kind=ANSWER')).meta.total).toBe(1);
      for (const query of ['status=NOPE', 'kind=NOPE']) {
        await t
          .send('get', `/admin/qa?${query}`, { token: moderator })
          .expect(400);
      }
    });

    it('刪除後重新送出，審核員仍看得到送過的總數', async () => {
      const { token } = await newUser();
      for (const { id } of [
        await ask(token),
        await answer(token, { practiceQuestion: PRACTICE[0] }),
      ]) {
        await t.send('delete', `/me/qa/${id}`, { token }).expect(204);
      }
      await ask(token);
      expect((await queue()).data).toMatchObject([{ authorPostCount: 3 }]);
    });

    it('狀態機：只接受合法的動作，且只有成功的動作留下紀錄', async () => {
      const reach: Record<SubmissionStatus, QaAction['action'][]> = {
        PENDING: [],
        PUBLISHED: ['APPROVE'],
        REJECTED: ['REJECT'],
        HIDDEN: ['APPROVE', 'HIDE'],
      };
      const allowed: Record<string, SubmissionStatus> = {
        'PENDING APPROVE': 'PUBLISHED',
        'PENDING REJECT': 'REJECTED',
        'PUBLISHED HIDE': 'HIDDEN',
        'HIDDEN RESTORE': 'PUBLISHED',
      };
      const { token } = await newUser();
      for (const status of Object.keys(reach) as SubmissionStatus[]) {
        for (const action of [
          'APPROVE',
          'REJECT',
          'HIDE',
          'RESTORE',
        ] as const) {
          const { id } = await ask(token);
          for (const step of reach[status]) {
            await act(id, step, '前置動作').expect(200);
          }
          const res = await act(id, action, '測試說明');
          const next = allowed[`${status} ${action}`];
          expect([status, action, res.status]).toEqual([
            status,
            action,
            next ? 200 : 409,
          ]);
          if (next) expect((res.body as AdminQaPost).status).toBe(next);
          const logs = await t.db.query<unknown[]>(
            `SELECT action, note, "moderatorId" FROM moderation_logs
             WHERE "qaPostId" = $1 ORDER BY id`,
            [id],
          );
          expect(logs.slice(reach[status].length)).toEqual(
            next ? [{ action, note: '測試說明', moderatorId }] : [],
          );
          await t.send('delete', `/me/qa/${id}`, { token }).expect(204);
        }
      }
    });

    it('退回與下架要填原因，作者看得到；恢復後清除，公開時間不變', async () => {
      const { token } = await newUser();
      const { id } = await ask(token);
      await act(id, 'REJECT').expect(400);
      await act(id, 'REJECT', '  ').expect(400);
      await act(id, 'REJECT', '字'.repeat(501)).expect(400);
      await act(id, 'MARK_DISPUTED' as 'HIDE', '說明').expect(400);
      await act(2_000_000_000, 'APPROVE').expect(404);
      const publishedAt = () =>
        t.db.query<unknown[]>(
          'SELECT "publishedAt" FROM qa_posts WHERE id = $1',
          [id],
        );
      await approve(id);
      const original = await publishedAt();
      await act(id, 'HIDE').expect(400);
      await act(id, 'HIDE', '下架原因').expect(200);
      expect((await mine(token))[0]).toMatchObject({
        status: 'HIDDEN',
        moderationNote: '下架原因',
      });
      await act(id, 'RESTORE').expect(200);
      expect((await mine(token))[0].moderationNote).toBeNull();
      expect(await publishedAt()).toEqual(original);
    });

    it('同時核可同一則，只成功一次', async () => {
      const { token } = await newUser();
      const { id } = await ask(token);
      const results = await Promise.all(
        Array.from({ length: 5 }, () => act(id, 'APPROVE')),
      );
      expect(results.map(({ status }) => status).sort()).toEqual([
        200, 409, 409, 409, 409,
      ]);
    });
  });

  describe('檢舉', () => {
    it('可檢舉公開的提問與回答；類型不符、未公開與不存在的回應相同', async () => {
      const { token } = await newUser();
      const question = await publishedQuestion(token);
      const reply = await answer(token, { questionId: question.publicId });
      const replyId = await publicId(reply.id);
      const missing = { statusCode: 404, message: '找不到這則內容' };
      for (const [type, id] of [
        ['ANSWER', replyId],
        ['ANSWER', question.publicId],
        ['INTERVIEW', question.publicId],
        ['QUESTION', '00000000-0000-4000-8000-000000000000'],
      ] as const) {
        expect((await report(type, id).expect(404)).body).toEqual(missing);
      }
      await approve(reply.id);
      await report('QUESTION', question.publicId).expect(201);
      const { body } = await report('ANSWER', replyId).expect(201);
      expect(body).toEqual({ received: true });
      // 檢舉不會自動下架
      expect((await page()).questions.data[0].answers).toHaveLength(1);

      const reports = async (status: string) =>
        (
          (
            await t
              .send('get', `/admin/reports?status=${status}`, {
                token: moderator,
              })
              .expect(200)
          ).body as Paginated<AdminReport>
        ).data;
      const open = await reports('OPEN');
      expect(open).toMatchObject([
        {
          targetType: 'QUESTION',
          submission: null,
          qaPost: { id: question.id, kind: 'QUESTION', openReports: 1 },
        },
        {
          targetType: 'ANSWER',
          submission: null,
          qaPost: { id: reply.id, kind: 'ANSWER', openReports: 1 },
        },
      ]);
      const [admin] = (await queue('kind=ANSWER')).data;
      expect(open[1].qaPost).toEqual(admin);

      const resolved = await t
        .send('post', `/admin/reports/${open[1].id}/resolve`, {
          token: moderator,
        })
        .send({ resolution: '查無問題' })
        .expect(200);
      expect(resolved.body).toMatchObject({
        status: 'RESOLVED',
        submission: null,
        qaPost: { id: reply.id, openReports: 0 },
      });
      expect(
        await t.db.query(
          `SELECT action, note, "submissionId" FROM moderation_logs
           WHERE "qaPostId" = $1 ORDER BY id DESC LIMIT 1`,
          [reply.id],
        ),
      ).toEqual([
        { action: 'RESOLVE_REPORT', note: '查無問題', submissionId: null },
      ]);
      expect(await reports('OPEN')).toHaveLength(1);
    });

    it('結案與作者刪除同時發生，不會互相等待', async () => {
      const { token } = await newUser();
      const question = await publishedQuestion(token);
      await report('QUESTION', question.publicId).expect(201);
      const [{ id }] = await t.db.query<[{ id: number }]>(
        'SELECT id FROM content_reports WHERE "qaPostId" = $1',
        [question.id],
      );
      await withTransaction(t, async (deleting) => {
        // 刪除會先鎖住提問，再由外鍵刪除檢舉
        await deleting.query(
          'SELECT 1 FROM qa_posts WHERE id = $1 FOR UPDATE',
          [question.id],
        );
        const resolving = t
          .send('post', `/admin/reports/${id}/resolve`, { token: moderator })
          .send({ resolution: '結案' })
          .then(({ status }) => status);
        await untilBlocked(t);
        await deleting.query('DELETE FROM qa_posts WHERE id = $1', [
          question.id,
        ]);
        await deleting.commitTransaction();
        expect(await resolving).toBe(404);
      });
    });

    it('資料庫拒絕同時或都沒有指定投稿與問答的檢舉', async () => {
      await expect(
        t.db.query(
          `INSERT INTO content_reports ("targetType", reason, detail)
           VALUES ('QUESTION', 'OTHER', '這是測試用的檢舉說明文字')`,
        ),
      ).rejects.toThrow('CHK_content_reports_target');
    });
  });

  it('查詢次數與筆數無關', async () => {
    const { token } = await newUser();
    for (let i = 0; i < 3; i++) {
      const { publicId: questionId } = await publishedQuestion(token);
      await approve((await answer(token, { questionId })).id);
    }
    const query = jest.spyOn(PostgresQueryRunner.prototype, 'query');
    const count = async (path: string) => {
      query.mockClear();
      await t.send('get', path, { token: moderator }).expect(200);
      return query.mock.calls.length;
    };
    for (const path of ['/admin/qa', `/roles/${ROLE_SLUG}/qa`]) {
      const one = await count(`${path}?limit=1`);
      expect(
        Math.abs((await count(`${path}?limit=50`)) - one),
      ).toBeLessThanOrEqual(1);
    }
    query.mockRestore();
  });

  it('migration 可在已有問答、檢舉與進度回報時還原並重新執行', async () => {
    const { token, id: userId } = await newUser();
    const { publicId: questionId } = await publishedQuestion(token);
    await report('QUESTION', questionId).expect(201);
    const companyId = await createCompany(t, '測試甲公司');
    await t.db.query(
      `INSERT INTO progress_reports ("userId", "companyId", "roleId", stage, outcome, month)
       SELECT $1, $2, id, 'APPLIED', 'NO_REPLY', '2026-01' FROM job_roles LIMIT 1`,
      [userId, companyId],
    );
    await t.db.query(
      `INSERT INTO moderation_logs (action, "progressReportId")
       SELECT 'INCLUDE', id FROM progress_reports`,
    );
    const users = () => t.db.query('SELECT id, email FROM users ORDER BY id');
    const before: unknown = await users();
    // 後面可能還有較新的 migration，一路還原到交換站那一個
    const exchangeApplied = async () => {
      const rows: unknown[] = await t.db.query(
        `SELECT 1 FROM migrations WHERE name = 'Exchange1798416000000'`,
      );
      return rows.length > 0;
    };
    while (await exchangeApplied()) await t.db.undoLastMigration();
    for (const table of ['qa_posts', 'progress_reports']) {
      await expect(t.db.query(`SELECT 1 FROM ${table}`)).rejects.toThrow(table);
    }
    expect(await users()).toEqual(before);
    await expect(
      t.db.query(`INSERT INTO moderation_logs (action) VALUES ('INCLUDE')`),
    ).rejects.toThrow('CHK_moderation_logs_action');
    await t.db.runMigrations();
    const { upQueries } = await t.db.driver.createSchemaBuilder().log();
    expect(upQueries).toEqual([]);
    expect(await users()).toEqual(before);
    await ask(token);
  });
});
