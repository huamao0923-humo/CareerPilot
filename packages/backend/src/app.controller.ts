// src/app.controller.ts
import { Controller, Get, Query } from '@nestjs/common';
import { AppService } from './app.service';
import { MailService } from './mail/mail.service'; // 1. 引入 MailService

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly mailService: MailService, // 2. 注入 MailService
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  // ==========================================
  // 🔥 3. 新增測試寄信 API
  // 路徑: /test-mail?email=你的信箱
  // ==========================================
  @Get('test-mail')
  async testMail(@Query('email') email: string) {
    // 防呆：如果沒填 email 參數，回傳提示
    if (!email) {
      return { 
        success: false, 
        message: '請提供 email 參數，例如 /test-mail?email=xxx@gmail.com' 
      };
    }
    
    // 呼叫 Service 寄出測試信
    return this.mailService.sendTestEmail(email);
  }
}