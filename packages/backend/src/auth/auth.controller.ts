import type { AuthResult } from '@careerpilot/shared';
import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { hours, minutes, Throttle } from '@nestjs/throttler';
import type { User } from '../users/user.entity';
import { AuthService } from './auth.service';
import { CurrentUser } from './current-user.decorator';
import {
  ForgotPasswordDto,
  LoginDto,
  ResetPasswordDto,
  SignupDto,
  VerifyEmailDto,
} from './dto/auth.dto';
import { JwtAuthGuard } from './guards';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('signup')
  @Throttle({ default: { limit: 10, ttl: hours(1) } })
  signup(@Body() body: SignupDto): Promise<AuthResult> {
    return this.auth.signup(body);
  }

  @Post('login')
  @HttpCode(200)
  @Throttle({ default: { limit: 10, ttl: minutes(5) } })
  login(@Body() body: LoginDto): Promise<AuthResult> {
    return this.auth.login(body);
  }

  @Post('forgot-password')
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: hours(1) } })
  forgotPassword(@Body() body: ForgotPasswordDto): { message: string } {
    return this.auth.forgotPassword(body.email);
  }

  @Post('reset-password')
  @HttpCode(200)
  @Throttle({ default: { limit: 10, ttl: hours(1) } })
  resetPassword(@Body() body: ResetPasswordDto): Promise<{ message: string }> {
    return this.auth.resetPassword(body.token, body.password);
  }

  @Post('verify-email')
  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 10, ttl: hours(1) } })
  verifyEmail(
    @CurrentUser() user: User,
    @Body() { token }: VerifyEmailDto,
  ): Promise<{ message: string }> {
    return this.auth.verifyEmail(user.id, token);
  }
}
