import type { LoginMethods, Me } from '@careerpilot/shared';
import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { hours, minutes, Throttle } from '@nestjs/throttler';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthService } from '../auth/auth.service';
import { CurrentUser } from '../auth/current-user.decorator';
import { OAuthCallbackDto } from '../auth/dto/oauth.dto';
import { JwtAuthGuard } from '../auth/guards';
import { OAuthService } from '../auth/oauth.service';
import { verifyPassword } from '../auth/password';
import { deleteUnusedPendingCompanies } from '../companies/pending-companies';
import { DeleteMeDto, LoginProviderParam, UpdateMeDto } from './dto/me.dto';
import { toMe } from './to-me';
import { User } from './user.entity';

@Controller('me')
@UseGuards(JwtAuthGuard)
export class MeController {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly auth: AuthService,
    private readonly oauth: OAuthService,
  ) {}

  @Get()
  get(@CurrentUser() user: User): Me {
    return toMe(user);
  }

  @Patch()
  async update(
    @CurrentUser() user: User,
    @Body() { nickname }: UpdateMeDto,
  ): Promise<Me> {
    await this.users.update(user.id, { nickname });
    return toMe({ ...user, nickname });
  }

  @Post('verify-email')
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: hours(1) } })
  resendVerification(@CurrentUser() user: User): Promise<{ sent: boolean }> {
    return this.auth.resendVerification(user);
  }

  @Get('login-methods')
  loginMethods(@CurrentUser() user: User): Promise<LoginMethods> {
    return this.oauth.loginMethods(user.id);
  }

  @Post('login-methods/:provider')
  @HttpCode(200)
  @Throttle({ default: { limit: 10, ttl: minutes(5) } })
  link(
    @CurrentUser() user: User,
    @Param() { provider }: LoginProviderParam,
    @Body() body: OAuthCallbackDto,
  ): Promise<LoginMethods> {
    return this.oauth.link(user.id, provider, body);
  }

  @Delete('login-methods/:provider')
  @Throttle({ default: { limit: 10, ttl: minutes(5) } })
  unlink(
    @CurrentUser() user: User,
    @Param() { provider }: LoginProviderParam,
  ): Promise<LoginMethods> {
    return this.oauth.unlink(user.id, provider);
  }

  /** 個人資料、投稿、進度回報、工作體驗、問答與其檢舉由外鍵一併刪除 */
  @Delete()
  @HttpCode(204)
  @Throttle({ default: { limit: 10, ttl: minutes(5) } })
  async remove(
    @CurrentUser() user: User,
    @Body() { password }: DeleteMeDto,
  ): Promise<void> {
    const { password: hash } = await this.users.findOneOrFail({
      where: { id: user.id },
      select: { id: true, password: true },
    });
    // 只用第三方登入的帳號沒有密碼可以確認
    if (hash !== null) {
      if (!password) throw new BadRequestException('請輸入密碼');
      if (!(await verifyPassword(password, hash))) {
        // 不用 401，避免前端誤判為登入失效
        throw new ForbiddenException('密碼不正確');
      }
    }
    await this.users.manager.transaction(async (manager) => {
      // 與審核相同，依 id 順序先鎖投稿與各種回報再鎖使用者，避免互相等待
      for (const table of [
        'submissions',
        'progress_reports',
        'workplace_reports',
      ]) {
        await manager.query(
          `SELECT 1 FROM ${table} WHERE "userId" = $1 ORDER BY id FOR UPDATE`,
          [user.id],
        );
      }
      await manager.delete(User, user.id);
      await deleteUnusedPendingCompanies(manager);
    });
  }
}
