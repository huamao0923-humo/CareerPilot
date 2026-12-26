import type { AuthResult, LoginInput, SignupInput } from '@careerpilot/shared';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { createHash, randomBytes } from 'crypto';
import { MoreThan, QueryFailedError, Repository } from 'typeorm';
import { MailService } from '../mail/mail.service';
import { toMe } from '../users/to-me';
import { User } from '../users/user.entity';
import type { JwtPayload } from './jwt.strategy';
import { hashPassword, verifyPassword } from './password';

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000;
const VERIFY_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
const UNIQUE_VIOLATION = '23505';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly jwt: JwtService,
    private readonly mail: MailService,
  ) {}

  async signup({
    email,
    password,
    nickname,
  }: SignupInput): Promise<AuthResult> {
    const { token, ...verifyToken } = newVerifyToken();
    const user = this.users.create({
      email,
      password: await hashPassword(password),
      nickname,
      ...verifyToken,
    });
    try {
      await this.users.insert(user);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === UNIQUE_VIOLATION
      ) {
        throw new ConflictException('這個 Email 已經註冊過了');
      }
      throw error;
    }
    // 不等待寄信：信寄不出去時仍註冊成功，之後可以重寄
    void this.sendVerifyLink(email, token);
    return this.issue(user);
  }

  async login({ email, password }: LoginInput): Promise<AuthResult> {
    const user = await this.users
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where({ email })
      .getOne();
    const valid = await verifyPassword(password, user?.password);
    if (!user || !valid) {
      throw new UnauthorizedException('Email 或密碼不正確');
    }
    return this.issue(user);
  }

  /** 不等待查詢與寄信就回應，內容與時間都不會透露帳號是否存在。 */
  forgotPassword(email: string): { message: string } {
    this.sendResetLink(email).catch((error: unknown) => {
      this.logger.error(
        `重設密碼處理失敗：${error instanceof Error ? error.name : 'Unknown'}`,
      );
    });
    return { message: '如果這個 Email 已註冊，我們會寄出重設密碼的連結' };
  }

  async resetPassword(
    token: string,
    password: string,
  ): Promise<{ message: string }> {
    const validToken = {
      resetTokenHash: hashToken(token),
      resetTokenExpiresAt: MoreThan(new Date()),
    };
    // 先確認連結有效再做昂貴的雜湊；更新時重複同一條件，確保連結只能用一次
    if (await this.users.existsBy(validToken)) {
      const { affected } = await this.users.update(validToken, {
        password: await hashPassword(password),
        tokenVersion: () => '"tokenVersion" + 1',
        resetTokenHash: null,
        resetTokenExpiresAt: null,
        // 收得到重設信，就證明是信箱的主人
        emailVerifiedAt: () => 'coalesce("emailVerifiedAt", now())',
        verifyTokenHash: null,
        verifyTokenExpiresAt: null,
      });
      if (affected) return { message: '密碼已更新，請重新登入' };
    }
    throw new BadRequestException('重設連結無效或已過期');
  }

  async verifyEmail(token: string): Promise<{ message: string }> {
    const { affected } = await this.users.update(
      {
        verifyTokenHash: hashToken(token),
        verifyTokenExpiresAt: MoreThan(new Date()),
      },
      {
        emailVerifiedAt: new Date(),
        verifyTokenHash: null,
        verifyTokenExpiresAt: null,
      },
    );
    if (!affected) throw new BadRequestException('驗證連結無效或已過期');
    return { message: 'Email 已完成驗證' };
  }

  /** 新的連結會取代先前寄出的 */
  async resendVerification(user: User): Promise<{ sent: boolean }> {
    if (user.emailVerifiedAt) {
      throw new ConflictException('這個 Email 已經驗證過了');
    }
    const { token, ...verifyToken } = newVerifyToken();
    await this.users.update(user.id, verifyToken);
    return { sent: await this.sendVerifyLink(user.email, token) };
  }

  private async sendVerifyLink(email: string, token: string): Promise<boolean> {
    try {
      return await this.mail.sendEmailVerification(email, token);
    } catch (error) {
      this.logger.error(
        `驗證信寄送失敗：${error instanceof Error ? error.name : 'Unknown'}`,
      );
      return false;
    }
  }

  private async sendResetLink(email: string): Promise<void> {
    const token = randomBytes(32).toString('base64url');
    const { affected } = await this.users.update(
      { email },
      {
        resetTokenHash: hashToken(token),
        resetTokenExpiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
      },
    );
    if (!affected) return;
    const { nickname } = await this.users.findOneByOrFail({ email });
    await this.mail.sendPasswordReset(email, nickname, token);
  }

  private async issue(user: User): Promise<AuthResult> {
    const payload: JwtPayload = { sub: user.id, version: user.tokenVersion };
    return {
      accessToken: await this.jwt.signAsync(payload),
      user: toMe(user),
    };
  }
}

function newVerifyToken() {
  const token = randomBytes(32).toString('base64url');
  return {
    token,
    verifyTokenHash: hashToken(token),
    verifyTokenExpiresAt: new Date(Date.now() + VERIFY_TOKEN_TTL_MS),
  };
}

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}
