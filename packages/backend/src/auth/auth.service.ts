// Path: src/auth/auth.service.ts
import { Injectable, UnauthorizedException, ConflictException, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { MailService } from '../mail/mail.service'; 
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto'; 

@Injectable()
export class AuthService {
  // 🚀 新增：定義 Logger 方便在 Render Logs 查看
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private mailService: MailService, 
  ) {}

  // ✨ 4. 忘記密碼：請求重設
  async forgotPassword(email: string) {
    this.logger.log(`🔍 收到忘記密碼請求，Email: ${email}`);

    // 1. 檢查使用者是否存在
    const user = await this.usersService.findOneByEmail(email);
    
    if (!user) {
      // 安全性考量：回傳成功訊息但不寄信
      this.logger.warn(`⚠️ 找不到使用者: ${email}，將不執行發信程序。`);
      return { message: '若此信箱已註冊，系統將寄出重設信件' };
    }

    this.logger.log(`✅ 找到使用者: ${user.nickname} (ID: ${user.id})`);

    try {
      // 2. 產生 32 字元的隨機 Token
      const resetToken = crypto.randomBytes(32).toString('hex');
      
      // 3. 設定 Token 過期時間 (現在時間 + 1 小時)
      const resetTokenExpires = new Date();
      resetTokenExpires.setHours(resetTokenExpires.getHours() + 1);

      this.logger.log(`🧬 已產生 Token，準備存入資料庫...`);

      // 4. 將 Token 與過期時間存入資料庫
      await this.usersService.updateResetToken(user.id, resetToken, resetTokenExpires);
      this.logger.log(`💾 資料庫更新成功。`);

      // 5. 呼叫 MailService 寄信
      this.logger.log(`📧 正在呼叫 MailService 發送信件至 ${user.email}...`);
      const mailSent = await this.mailService.sendResetPasswordEmail(user.email, user.nickname, resetToken);

      if (mailSent) {
        this.logger.log(`🎉 信件已成功交給發信伺服器！`);
      } else {
        this.logger.error(`❌ MailService 回報發信失敗，請檢查 Resend 設定。`);
      }

      return { message: '重設連結已寄出' };
    } catch (error: any) {
      this.logger.error(`💥 忘記密碼流程發生錯誤: ${error.message}`);
      throw error;
    }
  }

  // ✨ 5. 重設密碼：執行更新
  async resetPassword(token: string, newPass: string) {
    this.logger.log(`🔑 收到重設密碼請求，Token: ${token.substring(0, 8)}...`);

    // 1. 根據 Token 尋找使用者，且檢查 Token 是否未過期
    const user = await this.usersService.findByResetToken(token);

    if (!user) {
      this.logger.error(`❌ Token 無效或已過期`);
      throw new BadRequestException('重設連結無效或已過期');
    }

    this.logger.log(`✅ Token 驗證成功，正在為使用者 ${user.nickname} 更新密碼...`);

    // 2. 更新使用者密碼，並清除 Token 欄位
    await this.usersService.updatePassword(user.id, newPass);
    this.logger.log(`🎊 密碼更新完成！`);

    return { success: true, message: '密碼已成功更新' };
  }

  // --- 原有的 register, validateUser, login 程式碼 ---
  async register(registerDto: any) {
    const existingUser = await this.usersService.findOneByEmail(registerDto.email);
    if (existingUser) {
      throw new ConflictException('Email 已經被註冊過了');
    }
    return this.usersService.create({ ...registerDto, t_coins: 30 });
  }

  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.usersService.findOneByEmail(email);
    
    // 🔥 修正型別報錯：加入 user.password 檢查，確保不是 undefined
    if (user && user.password && (await bcrypt.compare(pass, user.password))) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  async login(user: any) {
    const payload = { email: user.email, sub: user.id, nickname: user.nickname, role: user.role };
    const token = this.jwtService.sign(payload);
    const finalUser = {
      id: user.id,
      email: user.email,
      nickname: user.nickname,
      role: user.role,
      t_coins: user.t_coins ?? user.tCoin ?? 0,
    };
    return {
      accessToken: token,
      access_token: token, // 保留 snake_case 以相容舊客戶端
      user: finalUser,
    };
  }
}