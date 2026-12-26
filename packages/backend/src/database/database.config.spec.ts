import { connectionOptions } from './database.config';

const REMOTE = 'postgres://u:p%40ss@db.example.test:6543/app';

describe('connectionOptions', () => {
  it.each(['localhost', '127.0.0.1', '[::1]'])('本機 %s 不使用 TLS', (host) => {
    expect(
      connectionOptions({ DATABASE_URL: `postgres://u:p@${host}/app` }),
    ).toMatchObject({ port: 5432, database: 'app', ssl: false });
  });

  it('非 production 拒絕非本機資料庫，錯誤訊息不含密碼', () => {
    expect(() => connectionOptions({ DATABASE_URL: REMOTE })).toThrow(
      /db\.example\.test(?!.*p%40ss)/,
    );
    expect(() =>
      connectionOptions({ DATABASE_URL: 'postgres:///app' }),
    ).toThrow('未指定主機');
  });

  it.each([{ ALLOW_REMOTE_DB: '1' }, { NODE_ENV: 'production' }])(
    '允許連線到遠端時驗證憑證：%o',
    (extra) => {
      expect(connectionOptions({ DATABASE_URL: REMOTE, ...extra })).toEqual({
        type: 'postgres',
        host: 'db.example.test',
        port: 6543,
        username: 'u',
        password: 'p@ss',
        database: 'app',
        ssl: { rejectUnauthorized: true },
      });
    },
  );

  it('網址參數不能繞過主機檢查', () => {
    const options = connectionOptions({
      DATABASE_URL: 'postgres://u:p@localhost/app?host=db.example.test',
    });
    expect(options.host).toBe('localhost');
    expect(JSON.stringify(options)).not.toContain('example.test');
  });

  it.each([undefined, '', 'not a url', 'mysql://localhost/app'])(
    '拒絕缺少或無效的連線字串：%s',
    (DATABASE_URL) => {
      expect(() => connectionOptions({ DATABASE_URL })).toThrow('DATABASE_URL');
    },
  );
});
