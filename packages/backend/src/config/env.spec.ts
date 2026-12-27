import { readAppEnv } from './env';

const DEVELOPMENT = {
  DATABASE_URL: 'postgres://localhost/db',
  JWT_SECRET: 's',
};

describe('readAppEnv', () => {
  it('開發環境只需要資料庫與 JWT 金鑰', () => {
    expect(readAppEnv(DEVELOPMENT)).toEqual({
      isProduction: false,
      port: 3001,
      jwtSecret: 's',
      webUrl: 'http://localhost:3000',
      corsOrigins: ['http://localhost:3000'],
      internalApiKey: null,
      oauth: {},
    });
  });

  it('列出所有缺少的變數', () => {
    expect(() => readAppEnv({ JWT_SECRET: ' ' })).toThrow(
      '缺少必要的環境變數：DATABASE_URL、JWT_SECRET',
    );
    expect(() =>
      readAppEnv({ ...DEVELOPMENT, NODE_ENV: 'production' }),
    ).toThrow('缺少必要的環境變數：INTERNAL_API_KEY、WEB_URL');
  });

  it('正式環境拒絕過短的 JWT 金鑰', () => {
    const production = {
      ...DEVELOPMENT,
      NODE_ENV: 'production',
      INTERNAL_API_KEY: 'key',
      WEB_URL: 'https://www.example.test',
    };
    expect(() => readAppEnv(production)).toThrow('至少要 32 個字元');
    const jwtSecret = 'a'.repeat(32);
    expect(readAppEnv({ ...production, JWT_SECRET: jwtSecret })).toMatchObject({
      isProduction: true,
      jwtSecret,
    });
  });

  it('第三方登入的 ID 與密鑰需成對設定', () => {
    expect(
      readAppEnv({
        ...DEVELOPMENT,
        LINE_CHANNEL_ID: ' 123 ',
        LINE_CHANNEL_SECRET: 'secret',
      }).oauth,
    ).toEqual({ line: { id: '123', secret: 'secret' } });
    expect(() =>
      readAppEnv({ ...DEVELOPMENT, GOOGLE_CLIENT_ID: 'id' }),
    ).toThrow('GOOGLE_CLIENT_ID 與 GOOGLE_CLIENT_SECRET 需同時設定');
  });

  it('CORS 白名單以逗號分隔，未設定時使用 WEB_URL', () => {
    const env = { ...DEVELOPMENT, WEB_URL: 'https://www.example.test/' };
    expect(readAppEnv(env).corsOrigins).toEqual(['https://www.example.test']);
    expect(
      readAppEnv({
        ...env,
        CORS_ORIGINS: 'https://a.example.test, https://b.example.test,',
      }).corsOrigins,
    ).toEqual(['https://a.example.test', 'https://b.example.test']);
  });
});
