import { Injectable, Logger } from '@nestjs/common';
import { Resend } from 'resend';
import { readAppEnv } from '../config/env';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  sendPasswordReset(
    to: string,
    nickname: string,
    token: string,
  ): Promise<boolean> {
    const link = `${readAppEnv().webUrl}/reset-password?token=${encodeURIComponent(token)}`;
    return this.send(
      to,
      '【職場天眼】重設密碼',
      `<p>${escapeHtml(nickname)} 您好：</p>
<p>我們收到重設密碼的請求，請在 1 小時內點選以下連結設定新密碼：</p>
<p><a href="${escapeHtml(link)}">重設密碼</a></p>
<p>如果不是您本人提出的請求，請忽略這封信，您的密碼不會改變。</p>`,
    );
  }

  /** 收件人還沒證明是本人，所以不放註冊者填的暱稱，也不提這個帳號會用來做什麼 */
  sendEmailVerification(to: string, token: string): Promise<boolean> {
    const link = `${readAppEnv().webUrl}/verify-email?token=${encodeURIComponent(token)}`;
    return this.send(
      to,
      '【職場天眼】請驗證您的 Email',
      `<p>您好：</p>
<p>有人用這個 Email 註冊了帳號。如果是您本人，請在 24 小時內點選以下連結，登入該帳號後完成驗證：</p>
<p><a href="${escapeHtml(link)}">驗證 Email</a></p>
<p>如果不是您本人，請忽略這封信。</p>`,
    );
  }

  /** 信中不寫公司名稱，避免從信箱看出投稿過哪家公司 */
  sendConfirmationRequest(
    to: string,
    nickname: string,
    note: string,
  ): Promise<boolean> {
    const link = `${readAppEnv().webUrl}/profile`;
    return this.send(
      to,
      '【職場天眼】請確認您的投稿內容',
      `<p>${escapeHtml(nickname)} 您好：</p>
<p>審核員想請您確認一篇投稿的內容，說明如下：</p>
<p>${escapeHtml(note).replaceAll('\n', '<br>')}</p>
<p>請登入後到<a href="${escapeHtml(link)}">我的投稿</a>查看，內容無誤請按「確認」，有誤可以刪除後重新投稿。</p>`,
    );
  }

  /** 沒有設定郵件金鑰時略過並回傳 false。日誌不記錄收件人與內容。 */
  private async send(
    to: string,
    subject: string,
    html: string,
  ): Promise<boolean> {
    const { RESEND_API_KEY, MAIL_FROM } = process.env;
    if (!RESEND_API_KEY || !MAIL_FROM) {
      this.logger.warn('未設定 RESEND_API_KEY 或 MAIL_FROM，略過寄信');
      return false;
    }
    const { error } = await new Resend(RESEND_API_KEY).emails.send({
      from: MAIL_FROM,
      to,
      subject,
      html,
    });
    if (error) {
      this.logger.error(`寄信失敗：${error.name}`);
      return false;
    }
    return true;
  }
}

export function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
