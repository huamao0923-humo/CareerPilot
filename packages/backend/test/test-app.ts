import type { AuthResult } from '@careerpilot/shared';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { MailService } from '../src/mail/mail.service';

export const PASSWORD = 'correct-horse-9';

/** 清空測試資料庫、執行正式 migration，並以正式設定啟動應用程式。寄信改為假物件。 */
export async function createTestApp() {
  const mail = {
    sendPasswordReset: jest.fn().mockResolvedValue(true),
    sendConfirmationRequest: jest.fn().mockResolvedValue(true),
    sendEmailVerification: jest.fn().mockResolvedValue(true),
  };
  const module = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(MailService)
    .useValue(mail)
    .compile();
  const app = module.createNestApplication<NestExpressApplication>();
  configureApp(app);

  const db = app.get(DataSource);
  if (!String(db.options.database).endsWith('_test')) {
    throw new Error('e2e 測試只能使用名稱以 _test 結尾的資料庫');
  }
  await db.dropDatabase();
  await db.runMigrations();
  await app.init();

  let lastIp = 0;
  /** 每次呼叫預設來自不同 IP，避免測試之間共用限流額度 */
  const send = (
    method: 'get' | 'post' | 'put' | 'patch' | 'delete',
    path: string,
    {
      token,
      ip = `198.51.100.${++lastIp}`,
    }: { token?: string; ip?: string } = {},
  ) => {
    const req = request(app.getHttpServer())
      [method](path)
      .set('x-internal-key', 'test-only-internal-key')
      .set('x-client-ip', ip);
    return token ? req.set('authorization', `Bearer ${token}`) : req;
  };

  const signup = async (name: string): Promise<AuthResult> => {
    const { body } = await send('post', '/auth/signup')
      .send({
        email: `${name}@example.test`,
        password: PASSWORD,
        nickname: `暱稱${name}`,
      })
      .expect(201);
    return body as AuthResult;
  };

  const signupAs =
    (role: 'MODERATOR' | 'ADMIN' | 'OWNER') =>
    async (name: string): Promise<AuthResult> => {
      const result = await signup(name);
      await db.query('UPDATE users SET role = $2 WHERE id = $1', [
        result.user.id,
        role,
      ]);
      return result;
    };
  const signupModerator = signupAs('MODERATOR');
  const signupAdmin = signupAs('ADMIN');
  const signupOwner = signupAs('OWNER');

  /** 直接標為已驗證；驗證流程由帳號的測試負責 */
  const verifyEmail = (userId: number) =>
    db.query(`UPDATE users SET "emailVerifiedAt" = now() WHERE id = $1`, [
      userId,
    ]);

  return {
    app,
    db,
    mail,
    send,
    signup,
    signupModerator,
    signupAdmin,
    signupOwner,
    verifyEmail,
  };
}

export type TestApp = Awaited<ReturnType<typeof createTestApp>>;
