import { Injectable, Logger } from '@nestjs/common';
import { Resend } from 'resend';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly resend: Resend | null;

  constructor() {
    const apiKey = process.env.MAIL_PASS;
    if (!apiKey) {
      this.logger.warn('MAIL_PASS not set — email sending is disabled');
      this.resend = null;
    } else {
      this.resend = new Resend(apiKey);
    }
  }

  /**
   * 發送重設密碼信件
   */
  async sendResetPasswordEmail(to: string, username: string, token: string) {
    if (!this.resend) {
      this.logger.warn(`MAIL_PASS not configured — skipping reset email to ${to}`);
      return false;
    }

    const resetLink = `https://www.taiwan-career-x.com/reset-password?token=${token}`;
    this.logger.log(`🔑 準備發送重設密碼信給: ${to}`);

    try {
      const { data, error } = await this.resend.emails.send({
        // 🚀 使用你在 Render 設定的專業寄件者
        from: process.env.MAIL_FROM || '台灣職人攻略 <noreply@taiwan-career-x.com>',
        to: [to],
        subject: '【台灣職人攻略】重設您的帳號密碼',
        html: `
          <div style="font-family: 'Microsoft JhengHei', Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #e1e1e1; padding: 20px; border-radius: 10px;">
            <div style="text-align: center; margin-bottom: 20px;">
              <h2 style="color: #4f46e5;">重設密碼請求</h2>
            </div>
            <p>您好 <strong>${username}</strong>，</p>
            <p>我們收到了您重設密碼的請求。請點擊下方的按鈕來設定新密碼：</p>
            <div style="text-align: center; margin: 40px 0;">
              <a href="${resetLink}" style="background-color: #4f46e5; color: white; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">立即重設密碼</a>
            </div>
            <p style="color: #666; font-size: 14px; line-height: 1.6;">
              此連結將在 <strong>1 小時</strong> 後失效。如果您沒有要求重設密碼，請忽略此信件，您的帳號目前仍是安全的。
            </p>
            <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
            <p style="color: #999; font-size: 12px; text-align: center;">
              此為系統自動發送，請勿直接回覆。<br>
              © 台灣職人攻略 Taiwan Career X
            </p>
          </div>
        `,
      });

      if (error) throw error;
      this.logger.log(`✅ 重設密碼信已成功寄出: ${data?.id}`);
      return true;
    } catch (error) {
      this.logger.error(`❌ 發信失敗: ${error.message}`);
      return false;
    }
  }

  /**
   * 保留原本的測試方法供除錯使用
   */
  async sendTestEmail(to: string) {
    if (!this.resend) {
      return { success: false, message: 'MAIL_PASS not configured on server' };
    }
    this.logger.log(`🧪 發送測試信至: ${to}`);
    return this.resend.emails.send({
      from: process.env.MAIL_FROM || 'onboarding@resend.dev',
      to: [to],
      subject: 'Resend 運作測試',
      html: '<strong>Resend 運作正常！您的後端已成功連線。</strong>',
    });
  }
}