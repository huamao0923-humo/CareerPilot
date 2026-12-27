import { escapeHtml } from './mail-html';
import { MailService } from './mail.service';

const send = jest.fn().mockResolvedValue({ error: null });
jest.mock('resend', () => ({
  Resend: class {
    emails = { send: (mail: object): unknown => send(mail) };
  },
}));

it('escapeHtml 讓暱稱無法插入 HTML', () => {
  expect(escapeHtml(`<a href="x">'&'</a>`)).toBe(
    '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;',
  );
});

describe('驗證信', () => {
  const original = { ...process.env };
  beforeEach(() => {
    Object.assign(process.env, {
      DATABASE_URL: 'postgres://localhost/unused_test',
      JWT_SECRET: 'test-only',
      WEB_URL: 'https://www.example.test',
      RESEND_API_KEY: 'test-only',
      MAIL_FROM: 'noreply@example.test',
    });
  });
  afterEach(() => {
    process.env = { ...original };
    jest.clearAllMocks();
  });

  it('只有驗證連結，不提應徵、投稿或公司', async () => {
    expect(
      await new MailService().sendEmailVerification('to@example.test', 'a b'),
    ).toBe(true);
    const [[mail]] = send.mock.calls as [
      [{ subject: string; html: string; text: string }],
    ];
    const link = 'https://www.example.test/verify-email?token=a%20b';
    expect(mail.html.match(/href="[^"]*"/g)).toEqual([`href="${link}"`]);
    expect(mail.html).toContain(
      'https://www.example.test/brand/email-header.jpg',
    );
    expect(mail.html).toContain('前往驗證 Email');
    for (const body of [mail.html, mail.text]) {
      expect(body).toContain(link);
      expect(body).toContain('24 小時內');
      expect(body).toContain('登入該帳號');
      expect(body).toContain('忽略這封信');
      expect(mail.subject + body).not.toMatch(
        /應徵|投稿|面試|薪資|公司|進度|求職|to@example\.test/,
      );
    }
  });

  it('沒有設定郵件金鑰時不寄，並回傳 false', async () => {
    process.env.RESEND_API_KEY = '';
    const silence = jest.spyOn(process.stdout, 'write').mockReturnValue(true);
    const warn = jest.spyOn(process.stderr, 'write').mockReturnValue(true);
    expect(
      await new MailService().sendEmailVerification('to@example.test', 'x'),
    ).toBe(false);
    silence.mockRestore();
    warn.mockRestore();
    expect(send).not.toHaveBeenCalled();
  });
});
