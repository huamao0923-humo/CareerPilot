import type { AuthResult, Me } from '@careerpilot/shared';
import request from 'supertest';
import { createTestApp, PASSWORD, type TestApp } from './test-app';

describe('帳號（e2e）', () => {
  let t: TestApp;

  beforeAll(async () => {
    t = await createTestApp();
  });
  afterAll(() => t.app.close());

  const login = (email: string, password: string) =>
    t.send('post', '/auth/login').send({ email, password });

  const requestReset = async (email: string): Promise<string> => {
    t.mail.sendPasswordReset.mockClear();
    await t.send('post', '/auth/forgot-password').send({ email }).expect(200);
    await waitFor(() => t.mail.sendPasswordReset.mock.calls.length > 0);
    return (t.mail.sendPasswordReset.mock.calls as string[][])[0][2];
  };

  it('基準 migration 與 entity 定義一致', async () => {
    const { upQueries } = await t.db.driver.createSchemaBuilder().log();
    expect(upQueries).toEqual([]);
  });

  it('註冊後只回傳合約欄位，密碼以雜湊儲存', async () => {
    const { body } = await t
      .send('post', '/auth/signup')
      .send({
        email: ' New.User@Example.test ',
        password: PASSWORD,
        nickname: ' 新人 ',
      })
      .expect(201);

    expect(body).toEqual({
      accessToken: expect.any(String) as string,
      user: {
        id: expect.any(Number) as number,
        email: 'new.user@example.test',
        nickname: '新人',
        role: 'USER',
        accessUntil: null,
        emailVerified: false,
      },
    });
    const [{ password }] = await t.db.query<[{ password: string }]>(
      `SELECT password FROM users WHERE email = 'new.user@example.test'`,
    );
    expect(password).toMatch(/^\$2b\$12\$/);
  });

  it('重複的 Email 回 409，大小寫視為相同，日誌不含個資', async () => {
    await t.signup('dup');
    const logs = [
      jest.spyOn(console, 'log').mockImplementation(),
      jest.spyOn(console, 'error').mockImplementation(),
      jest.spyOn(process.stdout, 'write').mockReturnValue(true),
      jest.spyOn(process.stderr, 'write').mockReturnValue(true),
    ];
    await t
      .send('post', '/auth/signup')
      .send({ email: 'DUP@example.test', password: PASSWORD, nickname: '重複' })
      .expect(409);
    const logged = JSON.stringify(logs.map((spy) => spy.mock.calls));
    logs.forEach((spy) => spy.mockRestore());
    expect(logged).not.toMatch(/example\.test/i);
  });

  it.each([
    ['密碼過短', { password: 'short' }],
    ['密碼超過 72 bytes', { password: '密'.repeat(25) }],
    ['暱稱過短', { nickname: 'a' }],
    ['Email 格式錯誤', { email: 'not-an-email' }],
    ['試圖指定角色', { role: 'MODERATOR' }],
  ])('拒絕註冊：%s', async (_name, override) => {
    const { body } = await t
      .send('post', '/auth/signup')
      .send({
        email: 'invalid@example.test',
        password: PASSWORD,
        nickname: '測試',
        ...override,
      })
      .expect(400);
    expect(body).toEqual({ statusCode: 400, message: [expect.any(String)] });
  });

  it('登入失敗時，帳號不存在與密碼錯誤的回應相同', async () => {
    await t.signup('login');
    await login('login@example.test', PASSWORD).expect(200);
    const wrong = await login('login@example.test', 'wrong-password');
    const missing = await login('nobody@example.test', 'wrong-password');
    expect(wrong.status).toBe(401);
    expect(missing.status).toBe(401);
    expect(missing.body).toEqual(wrong.body);
  });

  it('GET 與 PATCH /me 需登入，只回傳本人資料', async () => {
    const anonymous = await t.send('get', '/me').expect(401);
    expect(anonymous.body).toEqual({ statusCode: 401, message: '請先登入' });

    const { accessToken: token, user } = await t.signup('me');
    const me = await t.send('get', '/me', { token }).expect(200);
    expect(me.body).toEqual(user);
    const updated = await t
      .send('patch', '/me', { token })
      .send({ nickname: '新暱稱' })
      .expect(200);
    expect(updated.body).toEqual({ ...user, nickname: '新暱稱' });
  });

  it('忘記密碼不透露帳號是否存在，token 只存雜湊', async () => {
    await t.signup('forgot');
    const token = await requestReset('forgot@example.test');
    const [row] = await t.db.query<[Record<string, unknown>]>(
      `SELECT * FROM users WHERE email = 'forgot@example.test'`,
    );
    expect(row.resetTokenHash).toMatch(/^[0-9a-f]{64}$/);
    expect(JSON.stringify(row)).not.toContain(token);

    t.mail.sendPasswordReset.mockClear();
    const known = await t
      .send('post', '/auth/forgot-password')
      .send({ email: 'forgot@example.test' })
      .expect(200);
    const unknown = await t
      .send('post', '/auth/forgot-password')
      .send({ email: 'nobody@example.test' })
      .expect(200);
    expect(unknown.body).toEqual(known.body);
    await waitFor(() => t.mail.sendPasswordReset.mock.calls.length > 0);
    expect(t.mail.sendPasswordReset).toHaveBeenCalledTimes(1);
  });

  it('重設密碼後，舊的 JWT、舊密碼與用過的連結都失效', async () => {
    const { accessToken: oldToken } = await t.signup('reset');
    const resetToken = await requestReset('reset@example.test');
    const reset = (password: string) =>
      t
        .send('post', '/auth/reset-password')
        .send({ token: resetToken, password });

    await reset('new-password-1').expect(200);
    await reset('new-password-2').expect(400);
    await t.send('get', '/me', { token: oldToken }).expect(401);
    await login('reset@example.test', PASSWORD).expect(401);
    const { body } = await login('reset@example.test', 'new-password-1').expect(
      200,
    );
    await t
      .send('get', '/me', { token: (body as AuthResult).accessToken })
      .expect(200);
  });

  describe('Email 驗證', () => {
    const sent = () => t.mail.sendEmailVerification.mock.calls as string[][];
    const verify = (session: string, token: unknown) =>
      t.send('post', '/auth/verify-email', { token: session }).send({ token });
    const resend = (token: string) =>
      t.send('post', '/me/verify-email', { token });
    const isVerified = async (token: string) => {
      const { body } = await t.send('get', '/me', { token }).expect(200);
      return (body as Me).emailVerified;
    };
    const newUser = async (name: string) => {
      t.mail.sendEmailVerification.mockClear();
      const { accessToken: token } = await t.signup(name);
      const [[email, link]] = sent();
      expect(email).toBe(`${name}@example.test`);
      return { token, link };
    };

    it('註冊時寄出，token 只存雜湊，連結只能用一次', async () => {
      const { token, link } = await newUser('verify');
      expect(sent()).toHaveLength(1);
      const [row] = await t.db.query<[Record<string, unknown>]>(
        `SELECT * FROM users WHERE email = 'verify@example.test'`,
      );
      expect(row.verifyTokenHash).toMatch(/^[0-9a-f]{64}$/);
      expect(JSON.stringify(row)).not.toContain(link);
      const hours =
        ((row.verifyTokenExpiresAt as Date).getTime() - Date.now()) / 3_600_000;
      expect(hours).toBeGreaterThan(23.9);
      expect(hours).toBeLessThanOrEqual(24);

      await verify(token, 'wrong-token').expect(400);
      for (const invalid of ['', undefined, { $ne: '' }, 'a'.repeat(201)]) {
        await verify(token, invalid).expect(400);
      }
      expect(await isVerified(token)).toBe(false);
      const { body } = await verify(token, link).expect(200);
      expect(body).toEqual({ message: 'Email 已完成驗證' });
      expect(await isVerified(token)).toBe(true);
      const again = await verify(token, link).expect(400);
      expect(again.body).toEqual({
        statusCode: 400,
        message: '驗證連結無效、已過期，或不屬於目前登入的帳號',
      });
      await resend(token).expect(409);
    });

    it('只收得到信、但沒有登入該帳號的人不能驗證', async () => {
      const { token, link } = await newUser('verify-owner');
      const { accessToken: other } = await t.signup('verify-other');
      await t
        .send('post', '/auth/verify-email')
        .send({ token: link })
        .expect(401);
      await verify(other, link).expect(400);
      expect(await isVerified(token)).toBe(false);
      expect(await isVerified(other)).toBe(false);
      await verify(token, link).expect(200);
    });

    it('寄信失敗或寄不出去都不影響註冊，也不延遲，日誌不含 Email 與 token', async () => {
      const logs = [
        jest.spyOn(process.stdout, 'write').mockReturnValue(true),
        jest.spyOn(process.stderr, 'write').mockReturnValue(true),
      ];
      t.mail.sendEmailVerification.mockRejectedValueOnce(new Error('offline'));
      const { link } = await newUser('mail-down');
      // 永遠不會完成的寄信，註冊仍要回應
      t.mail.sendEmailVerification.mockReturnValueOnce(new Promise(() => {}));
      await newUser('mail-stuck');
      const logged = JSON.stringify(logs.map((spy) => spy.mock.calls));
      logs.forEach((spy) => spy.mockRestore());
      expect(logged).toContain('驗證信寄送失敗');
      expect(logged).not.toContain('example.test');
      expect(logged).not.toContain(link);
    });

    it('過期的連結無效；重寄後只有新的連結有效', async () => {
      const { token, link } = await newUser('verify-expired');
      await t.db.query(
        `UPDATE users SET "verifyTokenExpiresAt" = now() - interval '1 second'
         WHERE email = 'verify-expired@example.test'`,
      );
      await verify(token, link).expect(400);
      t.mail.sendEmailVerification.mockClear();
      const { body } = await resend(token).expect(200);
      expect(body).toEqual({ sent: true });
      const [[, fresh]] = sent();
      await verify(token, link).expect(400);
      await verify(token, fresh).expect(200);
      expect(await isVerified(token)).toBe(true);
    });

    it('重寄需登入並限流；沒有寄出時如實回傳', async () => {
      await t.send('post', '/me/verify-email').expect(401);
      const { token } = await newUser('verify-resend');
      const attempt = () =>
        t.send('post', '/me/verify-email', { token, ip: '203.0.113.50' });
      t.mail.sendEmailVerification.mockResolvedValueOnce(false);
      expect((await attempt().expect(200)).body).toEqual({ sent: false });
      const silence = jest.spyOn(process.stderr, 'write').mockReturnValue(true);
      t.mail.sendEmailVerification.mockRejectedValueOnce(new Error('offline'));
      expect((await attempt().expect(200)).body).toEqual({ sent: false });
      silence.mockRestore();
      for (let i = 0; i < 3; i++) await attempt().expect(200);
      await attempt().expect(429);
    });

    it('用重設密碼連結改密碼也視為已驗證，先前的驗證連結失效', async () => {
      const { link } = await newUser('verify-reset');
      const token = await requestReset('verify-reset@example.test');
      const verified = async () =>
        (
          await t.db.query<[{ verified: boolean }]>(
            `SELECT "emailVerifiedAt" IS NOT NULL AS verified FROM users
             WHERE email = 'verify-reset@example.test'`,
          )
        )[0].verified;
      // 只是要求重設還不算
      expect(await verified()).toBe(false);
      await t
        .send('post', '/auth/reset-password')
        .send({ token, password: 'new-password-1' })
        .expect(200);
      expect(await verified()).toBe(true);
      const { body } = await login(
        'verify-reset@example.test',
        'new-password-1',
      ).expect(200);
      await verify((body as AuthResult).accessToken, link).expect(400);
    });
  });

  it('過期的重設連結無效', async () => {
    await t.signup('expired');
    const token = await requestReset('expired@example.test');
    await t.db.query(
      `UPDATE users SET "resetTokenExpiresAt" = now() - interval '1 second'
       WHERE email = 'expired@example.test'`,
    );
    await t
      .send('post', '/auth/reset-password')
      .send({ token, password: 'new-password-1' })
      .expect(400);
  });

  it('刪除帳號需要密碼，刪除後 JWT 失效', async () => {
    const { accessToken: token, user } = await t.signup('delete');
    await t.send('delete', '/me').send({ password: PASSWORD }).expect(401);
    await t.send('delete', '/me', { token }).send({}).expect(400);
    await t
      .send('delete', '/me', { token })
      .send({ password: 'wrong-password' })
      .expect(403);
    await t.send('get', '/me', { token }).expect(200);

    await t
      .send('delete', '/me', { token })
      .send({ password: PASSWORD })
      .expect(204);
    await t.send('get', '/me', { token }).expect(401);
    expect(
      await t.db.query('SELECT 1 FROM users WHERE id = $1', [user.id]),
    ).toEqual([]);
  });

  describe('限流', () => {
    const attempt = (ip: string) =>
      t
        .send('post', '/auth/login', { ip })
        .send({ email: 'nobody@example.test', password: 'wrong-password' });

    it('依前端代理轉送的使用者 IP 分開計算', async () => {
      for (let i = 0; i < 10; i++) await attempt('203.0.113.1').expect(401);
      const { body } = await attempt('203.0.113.1').expect(429);
      expect(body).toEqual({
        statusCode: 429,
        message: '操作太頻繁，請稍後再試',
      });
      await attempt('203.0.113.2').expect(401);
    });

    it('金鑰不正確時，偽造 x-client-ip 無法取得新額度', async () => {
      const statuses: number[] = [];
      for (let i = 0; i < 11; i++) {
        const res = await request(t.app.getHttpServer())
          .post('/auth/login')
          .set('x-internal-key', 'wrong-key')
          .set('x-client-ip', `203.0.113.${100 + i}`)
          .send({ email: 'nobody@example.test', password: 'wrong-password' });
        statuses.push(res.status);
      }
      expect(statuses).toEqual([...Array<number>(10).fill(401), 429]);
    });

    it('同一段 IPv6 /64 共用額度', async () => {
      for (let i = 0; i < 10; i++) {
        await attempt(`2001:db8:0:1::${i + 1}`).expect(401);
      }
      await attempt('2001:0db8::1:ffff:0:0:1').expect(429);
      await attempt('2001:db8:0:2::1').expect(401);
    });

    it('只有前端標示為共用的頁面不限流；缺少使用者 IP 仍會限流', async () => {
      const get = (headers: Record<string, string>) =>
        request(t.app.getHttpServer()).get('/roles').set(headers);
      const key = { 'x-internal-key': 'test-only-internal-key' };
      for (let i = 0; i < 121; i++) {
        await get({ ...key, 'x-shared-fetch': '1' }).expect(200);
      }
      for (let i = 0; i < 120; i++) await get(key).expect(200);
      await get({ ...key, 'x-client-ip': '' }).expect(429);
      await get({ 'x-shared-fetch': '1' }).expect(429);
    });
  });
});

async function waitFor(condition: () => boolean): Promise<void> {
  const deadline = Date.now() + 5000;
  while (!condition()) {
    if (Date.now() > deadline) throw new Error('等待逾時');
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
}
