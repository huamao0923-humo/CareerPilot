import type {
  MyExperience,
  MyProfile,
  SaveExperience,
} from '@careerpilot/shared';
import { createRole, ROLE_SLUG } from './fixtures';
import { createTestApp, PASSWORD, type TestApp } from './test-app';

const experience = (override: object = {}): SaveExperience => ({
  companyName: '虛構公司',
  jobTitle: '資深會計',
  startMonth: '2020-03',
  endMonth: '2022-08',
  description: '虛構的工作內容',
  ...override,
});

describe('個人資料（e2e）', () => {
  let t: TestApp;
  /** 送出的內容全部會被拒絕，所以可以共用 */
  let rejected: string;

  beforeAll(async () => {
    t = await createTestApp();
    await createRole(t);
    rejected = (await t.signup('rejected')).accessToken;
  });
  afterAll(() => t.app.close());

  const read = async (token: string) =>
    (await t.send('get', '/me/profile', { token }).expect(200))
      .body as MyProfile;
  const add = async (token: string, override: object = {}) =>
    (
      await t
        .send('post', '/me/experiences', { token })
        .send(experience(override))
        .expect(201)
    ).body as MyExperience;

  it('都需要登入', async () => {
    await t.send('get', '/me/profile').expect(401);
    await t.send('put', '/me/profile').send({ nickname: '暱稱' }).expect(401);
    await t.send('post', '/me/experiences').send(experience()).expect(401);
    await t.send('put', '/me/experiences/1').send(experience()).expect(401);
    await t.send('delete', '/me/experiences/1').expect(401);
  });

  it('沒填過是空的；儲存後可以讀回、改寫與清空', async () => {
    const { accessToken: token, user } = await t.signup('identity');
    const empty = {
      nickname: user.nickname,
      jobStatus: null,
      role: null,
      yearsExperience: null,
      city: null,
      experiences: [],
    };
    expect(await read(token)).toEqual(empty);

    const saved = await t
      .send('put', '/me/profile', { token })
      .send({
        nickname: ' 新暱稱 ',
        jobStatus: 'OPEN',
        roleSlug: ROLE_SLUG,
        yearsExperience: 0,
        city: ' 台中市 ',
      })
      .expect(200);
    expect(saved.body).toEqual({
      nickname: '新暱稱',
      jobStatus: 'OPEN',
      role: { slug: ROLE_SLUG, name: `測試職務 ${ROLE_SLUG}` },
      yearsExperience: 0,
      city: '台中市',
      experiences: [],
    });
    expect(await read(token)).toEqual(saved.body);
    const me = await t.send('get', '/me', { token }).expect(200);
    expect(me.body).toEqual({ ...user, nickname: '新暱稱' });

    const cleared = await t
      .send('put', '/me/profile', { token })
      .send({ nickname: user.nickname, city: '' })
      .expect(200);
    expect(cleared.body).toEqual(empty);
  });

  it.each([
    ['暱稱過短', { nickname: 'a' }],
    ['沒有暱稱', { nickname: undefined }],
    ['狀態不在選項內', { jobStatus: 'RETIRED' }],
    ['職稱不存在', { roleSlug: 'no-such-role' }],
    ['年資為負數', { yearsExperience: -1 }],
    ['年資有小數', { yearsExperience: 1.5 }],
    ['所在地太長', { city: '城'.repeat(21) }],
    ['試圖改身分', { role: 'ADMIN' }],
  ])('拒絕身分資料：%s，而且不會只存一半', async (_name, override) => {
    const token = rejected;
    const before = await read(token);
    const { body } = await t
      .send('put', '/me/profile', { token })
      .send({ nickname: '改過的暱稱', ...override })
      .expect(400);
    expect((body as { message: string[] }).message).not.toHaveLength(0);
    expect(await read(token)).toEqual(before);
  });

  it('經歷可以新增、修改、刪除；在職的在前，其餘由近到遠', async () => {
    const { accessToken: token } = await t.signup('experience');
    const old = await add(token, { companyName: '最早的公司' });
    const current = await add(token, {
      companyName: '現在的公司',
      startMonth: '2023-01',
      endMonth: null,
      description: '',
    });
    const middle = await add(token, {
      companyName: '中間的公司',
      startMonth: '2022-09',
      endMonth: '2022-12',
    });
    expect(current).toEqual({
      id: expect.any(Number) as number,
      companyName: '現在的公司',
      jobTitle: '資深會計',
      startMonth: '2023-01',
      endMonth: null,
      description: null,
    });
    expect((await read(token)).experiences).toEqual([current, middle, old]);

    const updated = await t
      .send('put', `/me/experiences/${current.id}`, { token })
      .send(experience({ startMonth: '2019-01', endMonth: '2019-01' }))
      .expect(200);
    expect(updated.body).toEqual({
      id: current.id,
      ...experience({ startMonth: '2019-01', endMonth: '2019-01' }),
    });
    await t.send('delete', `/me/experiences/${old.id}`, { token }).expect(204);
    expect((await read(token)).experiences).toEqual([middle, updated.body]);
    await t.send('delete', `/me/experiences/${old.id}`, { token }).expect(404);
  });

  it.each([
    ['沒有公司', { companyName: ' ' }],
    ['公司名稱太長', { companyName: '司'.repeat(201) }],
    ['沒有職務', { jobTitle: '' }],
    ['到職月份格式不對', { startMonth: '2020-13' }],
    ['到職月份在未來', { startMonth: '2099-01', endMonth: null }],
    ['離職月份在未來', { endMonth: '2099-01' }],
    ['離職早於到職', { endMonth: '2020-02' }],
    ['沒說是否還在職', { endMonth: undefined }],
    ['工作內容太長', { description: '字'.repeat(1001) }],
  ])('拒絕經歷：%s', async (_name, override) => {
    const token = rejected;
    const { body } = await t
      .send('post', '/me/experiences', { token })
      .send(experience(override))
      .expect(400);
    expect((body as { message: string[] }).message).not.toHaveLength(0);
    expect((await read(token)).experiences).toEqual([]);
  });

  it('不能修改或刪除別人的經歷', async () => {
    const { accessToken: owner } = await t.signup('owner');
    const { accessToken: other } = await t.signupAdmin('other');
    const mine = await add(owner);
    await t
      .send('put', `/me/experiences/${mine.id}`, { token: other })
      .send(experience({ companyName: '被改掉' }))
      .expect(404);
    await t
      .send('delete', `/me/experiences/${mine.id}`, { token: other })
      .expect(404);
    expect((await read(owner)).experiences).toEqual([mine]);
    expect((await read(other)).experiences).toEqual([]);
  });

  it('最多 30 筆，同時送出也不會超過', async () => {
    const { accessToken: token, user } = await t.signup('many');
    await t.db.query(
      `INSERT INTO user_experiences ("userId", "companyName", "jobTitle", "startMonth")
       SELECT $1, '虛構公司', '職務', '2020-01' FROM generate_series(1, 29)`,
      [user.id],
    );
    const results = await Promise.all(
      [1, 2, 3].map(() =>
        t.send('post', '/me/experiences', { token }).send(experience()),
      ),
    );
    expect(results.map(({ status }) => status).sort()).toEqual([201, 409, 409]);
    expect((await read(token)).experiences).toHaveLength(30);
  });

  it('後台的會員清單看不到；刪除帳號會一併刪除', async () => {
    const { accessToken: token, user } = await t.signup('private');
    const { accessToken: admin } = await t.signupAdmin('viewer');
    await t
      .send('put', '/me/profile', { token })
      .send({ nickname: user.nickname, jobStatus: 'SEEKING', city: '祕密城市' })
      .expect(200);
    await add(token, { companyName: '祕密公司' });

    const members = await t
      .send('get', '/admin/members', { token: admin })
      .expect(200);
    expect(members.text).toContain(user.email);
    expect(members.text).not.toMatch(/祕密|SEEKING/);

    await t
      .send('delete', '/me', { token })
      .send({ password: PASSWORD })
      .expect(204);
    const [left] = await t.db.query<[{ count: number }]>(
      `SELECT (SELECT count(*) FROM user_profiles WHERE "userId" = $1)::int
            + (SELECT count(*) FROM user_experiences WHERE "userId" = $1)::int AS count`,
      [user.id],
    );
    expect(left.count).toBe(0);
  });
});
