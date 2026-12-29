import type {
  AuthResult,
  LoginMethods,
  LoginProvider,
  OAuthResult,
  OAuthStart,
} from '@careerpilot/shared';
import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { createHash } from 'crypto';
import { createTestApp, PASSWORD, type TestApp } from './test-app';

const CLIENT = { google: 'google-client-id', line: '1234567890' };
const ISSUER = {
  google: 'https://accounts.google.com',
  line: 'https://access.line.me',
};
const TOKEN_URL = {
  google: 'https://oauth2.googleapis.com/token',
  line: 'https://api.line.me/oauth2/v2.1/token',
};
const INPUT = { code: 'code', nonce: 'nonce', codeVerifier: 'v'.repeat(43) };

type Claims = Record<string, unknown>;

describe('第三方登入（e2e）', () => {
  let t: TestApp;
  let fetchMock: jest.SpyInstance;

  const reply = (body: unknown, status = 200) =>
    fetchMock.mockResolvedValueOnce(Response.json(body, { status }));
  const replyClaims = (provider: LoginProvider, claims: Claims) => {
    const payload = {
      iss: ISSUER[provider],
      aud: CLIENT[provider],
      exp: Math.floor(Date.now() / 1000) + 600,
      nonce: INPUT.nonce,
      ...claims,
    };
    const part = Buffer.from(JSON.stringify(payload)).toString('base64url');
    reply({ id_token: `e30.${part}.signature` });
  };
  const callback = (provider: LoginProvider, claims: Claims) => {
    replyClaims(provider, claims);
    return t.send('post', `/auth/oauth/${provider}/callback`).send(INPUT);
  };
  const signIn = async (provider: LoginProvider, claims: Claims) => {
    const { body } = await callback(provider, claims).expect(200);
    const result = body as OAuthResult;
    if (result.status !== 'SIGNED_IN') throw new Error('沒有直接登入');
    return result;
  };
  const gmail = (name: string, claims: Claims = {}): Claims => ({
    sub: `google-${name}`,
    email: `${name}@gmail.com`,
    email_verified: true,
    ...claims,
  });
  const lineTicket = async (sub: string) => {
    const { body } = await callback('line', { sub }).expect(200);
    const result = body as OAuthResult;
    if (result.status !== 'NEEDS_EMAIL') throw new Error('沒有要求 Email');
    return result.ticket;
  };
  const complete = (ticket: string, email: string) =>
    t.send('post', '/auth/oauth/complete').send({ ticket, email });
  const link = (token: string, provider: LoginProvider, claims: Claims) => {
    replyClaims(provider, claims);
    return t
      .send('post', `/me/login-methods/${provider}`, { token })
      .send(INPUT);
  };
  const methods = async (token: string) =>
    (await t.send('get', '/me/login-methods', { token }).expect(200))
      .body as LoginMethods;
  const signupWith = async (email: string) =>
    (
      await t
        .send('post', '/auth/signup')
        .send({ email, password: PASSWORD, nickname: '測試暱稱' })
        .expect(201)
    ).body as AuthResult;
  const countUsers = async (email: string) =>
    (
      await t.db.query<[{ count: number }]>(
        'SELECT count(*)::int AS count FROM users WHERE email = $1',
        [email],
      )
    )[0].count;

  beforeAll(async () => {
    t = await createTestApp();
  });
  beforeEach(() => {
    Object.assign(process.env, {
      GOOGLE_CLIENT_ID: CLIENT.google,
      GOOGLE_CLIENT_SECRET: 'google-secret',
      LINE_CHANNEL_ID: CLIENT.line,
      LINE_CHANNEL_SECRET: 'line-secret',
    });
    jest.clearAllMocks();
    fetchMock = jest
      .spyOn(globalThis, 'fetch')
      .mockRejectedValue(new Error('測試不可連到外部'));
  });
  afterEach(() => fetchMock.mockRestore());
  afterAll(async () => {
    for (const name of ['GOOGLE_CLIENT', 'LINE_CHANNEL']) {
      process.env[`${name}_ID`] = '';
      process.env[`${name}_SECRET`] = '';
    }
    await t.app.close();
  });

  it('停用的帳號也不能用第三方登入', async () => {
    const { user } = await signIn('google', gmail('suspended'));
    await t.db.query('UPDATE users SET "suspendedAt" = now() WHERE id = $1', [
      user.id,
    ]);
    await callback('google', gmail('suspended')).expect(403);
  });

  it('只列出已設定的登入方式，沒設定的不能使用', async () => {
    const providers = async () =>
      (await t.send('get', '/auth/oauth').expect(200)).body as unknown;
    expect(await providers()).toEqual({ providers: ['google', 'line'] });
    process.env.LINE_CHANNEL_ID = '';
    process.env.LINE_CHANNEL_SECRET = '';
    expect(await providers()).toEqual({ providers: ['google'] });
    for (const name of ['line', 'facebook', 'constructor']) {
      await t.send('post', `/auth/oauth/${name}/start`).expect(404);
      await t
        .send('post', `/auth/oauth/${name}/callback`)
        .send(INPUT)
        .expect(404);
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('授權網址帶 PKCE、state 與 nonce，只要求必要的權限', async () => {
    const start = async (provider: LoginProvider) => {
      const { body } = await t
        .send('post', `/auth/oauth/${provider}/start`)
        .expect(200);
      const { url, ...secrets } = body as OAuthStart;
      return { url: new URL(url), ...secrets };
    };
    const google = await start('google');
    expect(google.url.origin + google.url.pathname).toBe(
      'https://accounts.google.com/o/oauth2/v2/auth',
    );
    expect(Object.fromEntries(google.url.searchParams)).toEqual({
      response_type: 'code',
      client_id: CLIENT.google,
      redirect_uri: 'http://localhost:3000/api/auth/oauth/google/callback',
      scope: 'openid email',
      prompt: 'select_account',
      state: google.state,
      nonce: google.nonce,
      code_challenge: createHash('sha256')
        .update(google.codeVerifier)
        .digest('base64url'),
      code_challenge_method: 'S256',
    });
    expect(google.url.href).not.toContain(google.codeVerifier);
    const line = await start('line');
    expect(line.url.origin + line.url.pathname).toBe(
      'https://access.line.me/oauth2/v2.1/authorize',
    );
    expect(line.url.searchParams.get('scope')).toBe('openid');
    expect(line.state).not.toBe(google.state);
  });

  it.each(['google', 'line'] as const)(
    '%s：以授權碼與 code_verifier 換取 id_token',
    async (provider) => {
      await callback(provider, { sub: 'exchange' }).expect(200);
      const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
      expect(url).toBe(TOKEN_URL[provider]);
      expect(init.method).toBe('POST');
      expect(Object.fromEntries(init.body as URLSearchParams)).toEqual({
        grant_type: 'authorization_code',
        code: INPUT.code,
        redirect_uri: `http://localhost:3000/api/auth/oauth/${provider}/callback`,
        client_id: CLIENT[provider],
        client_secret: `${provider}-secret`,
        code_verifier: INPUT.codeVerifier,
      });
    },
  );

  it.each<[string, Claims]>([
    ['發行者不符', { iss: 'https://evil.example.test' }],
    ['發給別的應用程式', { aud: 'other-client' }],
    ['nonce 不符', { nonce: 'other' }],
    ['沒有 nonce', { nonce: undefined }],
    ['已過期', { exp: Math.floor(Date.now() / 1000) - 1 }],
    ['沒有 exp', { exp: undefined }],
    ['沒有識別碼', { sub: undefined }],
    ['識別碼過長', { sub: 'a'.repeat(256) }],
  ])('拒絕 id_token：%s', async (_, claims) => {
    const { body } = await callback('google', {
      ...gmail('rejected'),
      ...claims,
    }).expect(400);
    expect(body).toEqual({
      statusCode: 400,
      message: '登入沒有完成，請再試一次',
    });
    expect(await countUsers('rejected@gmail.com')).toBe(0);
  });

  it('換取失敗回 400、連不上回 502，日誌不含授權碼與密鑰', async () => {
    const logs = (['warn', 'error'] as const).map((level) =>
      jest.spyOn(Logger.prototype, level).mockReturnValue(undefined),
    );
    const send = () =>
      t
        .send('post', '/auth/oauth/google/callback')
        .send({ ...INPUT, code: 'SECRET-CODE' });
    try {
      reply({ error: 'invalid_grant' }, 400);
      await send().expect(400);
      reply({ access_token: 'no-id-token' });
      await send().expect(400);
      reply({ id_token: 'not-a-jwt' });
      await send().expect(400);
      reply(null);
      await send().expect(400);
      await send().expect(502);
    } finally {
      const logged = JSON.stringify(logs.map((spy) => spy.mock.calls));
      logs.forEach((spy) => spy.mockRestore());
      expect(logged).toContain('invalid_grant');
      expect(logged).not.toMatch(/SECRET-CODE|google-secret/);
    }
  });

  it('Google 第一次登入建立已驗證的帳號，之後以識別碼認人', async () => {
    const claims = gmail('NewUser');
    const first = await signIn('google', claims);
    expect(first.user).toMatchObject({
      email: 'newuser@gmail.com',
      emailVerified: true,
      role: 'USER',
    });
    expect(first.user.nickname).toMatch(/^會員\d{6}$/);
    expect(t.mail.sendEmailVerification).not.toHaveBeenCalled();
    await t.send('get', '/me', { token: first.accessToken }).expect(200);
    // 對方改了 Email 仍是同一個帳號
    const again = await signIn('google', {
      ...claims,
      email: 'renamed@gmail.com',
    });
    expect(again.user).toEqual(first.user);
    expect(await methods(first.accessToken)).toEqual({
      password: false,
      linked: ['google'],
    });
    // 沒有密碼的帳號不能用密碼登入
    for (const password of ['null', PASSWORD]) {
      await t
        .send('post', '/auth/login')
        .send({ email: 'newuser@gmail.com', password })
        .expect(401);
    }
  });

  it('Google 信箱的主人登入時連到既有帳號，已驗證的帳號保留密碼', async () => {
    const { user, accessToken } = await signupWith('owner@gmail.com');
    await t.verifyEmail(user.id);
    const result = await signIn('google', gmail('owner'));
    expect(result.user.id).toBe(user.id);
    expect(await methods(accessToken)).toEqual({
      password: true,
      linked: ['google'],
    });
  });

  it('既有帳號沒驗證過 Email 時，先占用的人失去所有登入方式', async () => {
    const squatter = await signupWith('victim@gmail.com');
    await link(squatter.accessToken, 'line', { sub: 'squatter' }).expect(200);
    await t
      .send('post', '/auth/forgot-password')
      .send({ email: 'victim@gmail.com' })
      .expect(200);
    const victim = await signIn('google', gmail('victim'));
    expect(victim.user).toMatchObject({
      id: squatter.user.id,
      emailVerified: true,
    });
    await t.send('get', '/me', { token: squatter.accessToken }).expect(401);
    await t
      .send('post', '/auth/login')
      .send({ email: 'victim@gmail.com', password: PASSWORD })
      .expect(401);
    expect(await methods(victim.accessToken)).toEqual({
      password: false,
      linked: ['google'],
    });
    await lineTicket('squatter');
  });

  it.each<[string, Claims, number]>([
    ['Google Workspace 信箱可以連結', { hd: 'company.example.test' }, 200],
    ['其他服務商的信箱不能連結', {}, 409],
  ])('%s', async (_, claims, status) => {
    const email = `staff${status}@company.example.test`;
    const { user } = await signupWith(email);
    await t.verifyEmail(user.id);
    const { body } = await callback('google', {
      sub: `staff-${status}`,
      email,
      email_verified: 'true',
      ...claims,
    }).expect(status);
    if (status === 409) {
      expect(body).toEqual({
        statusCode: 409,
        message:
          '這個 Email 已經註冊過了。請先用原本的方式登入，再到帳號頁連結 Google',
      });
    }
  });

  it('其他服務商的信箱第一次登入，建立未驗證的帳號並寄驗證信', async () => {
    const { user } = await signIn('google', {
      sub: 'outside',
      email: 'outside@example.test',
      email_verified: true,
    });
    expect(user.emailVerified).toBe(false);
    expect(t.mail.sendEmailVerification).toHaveBeenCalledWith(
      'outside@example.test',
      expect.any(String),
    );
  });

  it('Google 的 Email 未驗證時不採用', async () => {
    const { body } = await callback(
      'google',
      gmail('unverified', { email_verified: false }),
    ).expect(200);
    expect(body).toMatchObject({ status: 'NEEDS_EMAIL' });
  });

  it('LINE 第一次登入要填 Email，之後直接登入', async () => {
    const ticket = await lineTicket('line-user');
    await complete(ticket, 'not-an-email').expect(400);
    const { body } = await complete(ticket, ' Line@Example.test ').expect(200);
    const { user, accessToken } = body as AuthResult;
    expect(user).toMatchObject({
      email: 'line@example.test',
      emailVerified: false,
    });
    expect(t.mail.sendEmailVerification).toHaveBeenCalledTimes(1);
    expect(await methods(accessToken)).toEqual({
      password: false,
      linked: ['line'],
    });
    expect((await signIn('line', { sub: 'line-user' })).user.id).toBe(user.id);
    // 重複送出表單時登入同一個帳號，不會另外建立
    const again = await complete(ticket, 'second@example.test').expect(200);
    expect((again.body as AuthResult).user.id).toBe(user.id);
    expect(await countUsers('second@example.test')).toBe(0);
  });

  it('同時送出兩次表單只建立一個帳號', async () => {
    const ticket = await lineTicket('double');
    const results = await Promise.all(
      ['double@example.test', 'double@example.test'].map((email) =>
        complete(ticket, email).expect(200),
      ),
    );
    const ids = results.map(({ body }) => (body as AuthResult).user.id);
    expect(new Set(ids).size).toBe(1);
  });

  it('自己填的 Email 已有帳號時不會連過去', async () => {
    const { user, accessToken } = await signupWith('taken@example.test');
    await t.verifyEmail(user.id);
    const ticket = await lineTicket('taker');
    await complete(ticket, 'taken@example.test').expect(409);
    expect(await methods(accessToken)).toEqual({ password: true, linked: [] });
  });

  it('ticket 與登入用的 JWT 不能互相冒用', async () => {
    const { accessToken } = await t.signup('ticket');
    const { body } = await complete(accessToken, 'x@example.test').expect(400);
    expect(body).toEqual({
      statusCode: 400,
      message: '登入已逾時，請重新登入',
    });
    const ticket = await lineTicket('not-a-session');
    await t.send('get', '/me', { token: ticket }).expect(401);
    const expired = await t.app.get(JwtService).signAsync(
      { provider: 'line', subject: 'expired' },
      {
        secret: 'test-only-jwt-secret:oauth-ticket',
        expiresIn: -1,
      },
    );
    await complete(expired, 'expired@example.test').expect(400);
  });

  describe('帳號頁的登入方式', () => {
    it('需要登入', async () => {
      await t.send('get', '/me/login-methods').expect(401);
      await t.send('post', '/me/login-methods/line').send(INPUT).expect(401);
      await t.send('delete', '/me/login-methods/line').expect(401);
    });

    it('連結、解除連結，並用連結的帳號登入', async () => {
      const { accessToken: token, user } = await t.signup('linker');
      const { body } = await link(token, 'line', { sub: 'linker' }).expect(200);
      expect(body).toEqual({ password: true, linked: ['line'] });
      // 重複連結同一個不算錯
      await link(token, 'line', { sub: 'linker' }).expect(200);
      expect((await signIn('line', { sub: 'linker' })).user.id).toBe(user.id);
      const taken = await link(token, 'line', { sub: 'another' }).expect(409);
      expect(taken.body).toMatchObject({
        message: '你的帳號已經連結另一個 LINE 帳號，請先解除連結',
      });
      const removed = await t
        .send('delete', '/me/login-methods/line', { token })
        .expect(200);
      expect(removed.body).toEqual({ password: true, linked: [] });
      await lineTicket('linker');
      await t
        .send('delete', '/me/login-methods/facebook', { token })
        .expect(400);
    });

    it('不能搶走屬於別人的第三方帳號', async () => {
      const { accessToken: owner } = await t.signup('line-owner');
      await link(owner, 'line', { sub: 'shared' }).expect(200);
      const { accessToken: other } = await t.signup('line-thief');
      await link(other, 'line', { sub: 'shared' }).expect(409);
      expect((await methods(owner)).linked).toEqual(['line']);
      expect((await methods(other)).linked).toEqual([]);
    });

    it('不能解除唯一的登入方式，同時解除兩個也會留下一個', async () => {
      const { accessToken: token } = await signIn('google', gmail('only'));
      const unlink = (provider: LoginProvider) =>
        t.send('delete', `/me/login-methods/${provider}`, { token });
      await unlink('google').expect(409);
      await link(token, 'line', { sub: 'only' }).expect(200);
      const statuses = await Promise.all(
        (['google', 'line'] as const).map(
          async (provider) => (await unlink(provider)).status,
        ),
      );
      expect(statuses.sort()).toEqual([200, 409]);
      expect((await methods(token)).linked).toHaveLength(1);
    });
  });

  it('沒有密碼的帳號可以用忘記密碼設定密碼；Email 未驗證時一併移除原本的連結', async () => {
    const reset = async (email: string) => {
      t.mail.sendPasswordReset.mockClear();
      await t.send('post', '/auth/forgot-password').send({ email }).expect(200);
      const deadline = Date.now() + 5000;
      while (t.mail.sendPasswordReset.mock.calls.length === 0) {
        if (Date.now() > deadline) throw new Error('沒有寄出重設信');
        await new Promise((resolve) => setTimeout(resolve, 10));
      }
      const [[, , token]] = t.mail.sendPasswordReset.mock.calls as string[][];
      await t
        .send('post', '/auth/reset-password')
        .send({ token, password: PASSWORD })
        .expect(200);
      const { body } = await t
        .send('post', '/auth/login')
        .send({ email, password: PASSWORD })
        .expect(200);
      return methods((body as AuthResult).accessToken);
    };
    await signIn('google', gmail('set-password'));
    expect(await reset('set-password@gmail.com')).toEqual({
      password: true,
      linked: ['google'],
    });
    await complete(
      await lineTicket('squatter-2'),
      'victim-2@example.test',
    ).expect(200);
    // 信箱的主人誤按驗證信，也不會讓對方的登入方式變成有效
    const [[, link]] = t.mail.sendEmailVerification.mock.calls as string[][];
    await t
      .send('post', '/auth/verify-email')
      .send({ token: link })
      .expect(401);
    expect(await reset('victim-2@example.test')).toEqual({
      password: true,
      linked: [],
    });
  });

  it('沒有密碼的帳號不用密碼就能刪除，之後可以重新註冊', async () => {
    const { accessToken: token, user } = await signIn('google', gmail('leave'));
    await t.send('delete', '/me', { token }).send({}).expect(204);
    await t.send('get', '/me', { token }).expect(401);
    const back = await signIn('google', gmail('leave'));
    expect(back.user.id).not.toBe(user.id);
  });

  it('不保存對方提供的姓名與照片', async () => {
    const { user } = await signIn(
      'google',
      gmail('private', { name: 'REAL-NAME', picture: 'https://PHOTO.test' }),
    );
    const rows = await t.db.query<unknown[]>(
      `SELECT u.*, i.* FROM users u JOIN user_identities i ON i."userId" = u.id
       WHERE u.id = $1`,
      [user.id],
    );
    expect(rows).toHaveLength(1);
    expect(JSON.stringify(rows)).not.toMatch(/REAL-NAME|PHOTO/);
  });

  it('回呼有限流', async () => {
    const attempt = () =>
      t
        .send('post', '/auth/oauth/google/callback', { ip: '203.0.113.77' })
        .send({});
    for (let i = 0; i < 20; i++) await attempt().expect(400);
    await attempt().expect(429);
  });
});
