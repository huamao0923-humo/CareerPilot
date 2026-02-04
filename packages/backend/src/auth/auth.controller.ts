// src/auth/auth.controller.ts
import { Controller, Post, Body, UnauthorizedException, Get, UseGuards, Request } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { JwtAuthGuard } from './jwt-auth.guard'; 

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
  ) {}

  // ✨ 登入 API
  @Post('login')
  async login(@Body() body: any) {
    const user = await this.authService.validateUser(body.email, body.password);
    if (!user) {
      throw new UnauthorizedException('帳號或密碼錯誤');
    }
    return this.authService.login(user);
  }

  // ✨ 註冊 API
  @Post('signup')
  async signup(@Body() body: any) {
    const newUser = await this.authService.register(body);
    return this.authService.login(newUser);
  }

  // ✨ 忘記密碼：請求重設信件
  // POST http://localhost:3001/auth/forgot-password
  @Post('forgot-password')
  async forgotPassword(@Body('email') email: string) {
    return await this.authService.forgotPassword(email);
  }

  // ✨ 重設密碼：提交新密碼
  // POST http://localhost:3001/auth/reset-password
  @Post('reset-password')
  async resetPassword(@Body() body: { token: string; newPass: string }) {
    return await this.authService.resetPassword(body.token, body.newPass);
  }

  // 👇 Profile API (給前端 refreshProfile 用)
  @UseGuards(JwtAuthGuard)
  @Get('profile')
  async getProfile(@Request() req) {
    const user = await this.usersService.findOne(req.user.id);
    return user;
  }
}