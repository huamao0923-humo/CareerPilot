import type {
  AuthResult,
  LoginMethods,
  LoginProvider,
  OAuthCallbackInput,
  OAuthResult,
} from '@careerpilot/shared';
import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { randomInt } from 'crypto';
import { DataSource, type EntityManager } from 'typeorm';
import { isUniqueViolation } from '../common/unique-violation';
import { readAppEnv } from '../config/env';
import { UserIdentity } from '../users/user-identity.entity';
import { User } from '../users/user.entity';
import { AuthService, newVerifyToken } from './auth.service';
import { type ExternalIdentity, OAuthClientService } from './oauth-client';

type Ticket = Pick<ExternalIdentity, 'provider' | 'subject'>;

const PROVIDER_NAMES: Record<LoginProvider, string> = {
  google: 'Google',
  line: 'LINE',
};

@Injectable()
export class OAuthService {
  constructor(
    private readonly db: DataSource,
    private readonly jwt: JwtService,
    private readonly auth: AuthService,
    private readonly client: OAuthClientService,
  ) {}

  async signIn(
    provider: string,
    input: OAuthCallbackInput,
  ): Promise<OAuthResult> {
    const identity = await this.client.exchange(provider, input);
    const user = await this.findUser(identity);
    if (user) return { status: 'SIGNED_IN', ...(await this.auth.issue(user)) };
    if (!identity.email) {
      const ticket: Ticket = {
        provider: identity.provider,
        subject: identity.subject,
      };
      return {
        status: 'NEEDS_EMAIL',
        ticket: await this.jwt.signAsync(ticket, {
          secret: ticketSecret(),
          expiresIn: '15m',
        }),
      };
    }
    return {
      status: 'SIGNED_IN',
      ...(await this.register(identity, identity.email, identity.ownsEmail)),
    };
  }

  /** 使用者自己填的 Email 還沒證明是本人的，所以不會連到既有帳號 */
  async complete(ticket: string, email: string): Promise<AuthResult> {
    let identity: Ticket;
    try {
      identity = await this.jwt.verifyAsync<Ticket>(ticket, {
        secret: ticketSecret(),
        algorithms: ['HS256'],
      });
    } catch {
      throw new BadRequestException('登入已逾時，請重新登入');
    }
    const user = await this.findUser(identity);
    if (user) return this.auth.issue(user);
    return this.register(identity, email, false);
  }

  async loginMethods(userId: number): Promise<LoginMethods> {
    return readLoginMethods(this.db.manager, userId);
  }

  async link(
    userId: number,
    provider: string,
    input: OAuthCallbackInput,
  ): Promise<LoginMethods> {
    const identity = await this.client.exchange(provider, input);
    const owner = await this.findUser(identity);
    if (owner && owner.id !== userId) throw belongsToOther(identity);
    if (!owner) {
      try {
        await this.db.manager.insert(UserIdentity, {
          userId,
          provider: identity.provider,
          subject: identity.subject,
        });
      } catch (error) {
        if (!isUniqueViolation(error)) throw error;
        const name = PROVIDER_NAMES[identity.provider];
        throw new ConflictException(
          `你的帳號已經連結另一個 ${name} 帳號，請先解除連結`,
        );
      }
    }
    return this.loginMethods(userId);
  }

  unlink(userId: number, provider: LoginProvider): Promise<LoginMethods> {
    return this.db.transaction(async (manager) => {
      // 鎖住帳號，避免同時解除兩個而一個登入方式都不剩
      await manager.findOneOrFail(User, {
        where: { id: userId },
        lock: { mode: 'pessimistic_write' },
      });
      const { password, linked } = await readLoginMethods(manager, userId);
      if (!password && linked.every((each) => each === provider)) {
        throw new ConflictException(
          '這是你唯一的登入方式。請先設定密碼，或連結另一個帳號',
        );
      }
      await manager.delete(UserIdentity, { userId, provider });
      return readLoginMethods(manager, userId);
    });
  }

  private async findUser({ provider, subject }: Ticket): Promise<User | null> {
    const identity = await this.db.manager.findOne(UserIdentity, {
      where: { provider, subject },
      relations: { user: true },
    });
    return identity?.user ?? null;
  }

  private async register(
    identity: Ticket,
    email: string,
    ownsEmail: boolean,
  ): Promise<AuthResult> {
    const { token, ...verifyToken } = newVerifyToken();
    const conflict = () =>
      new ConflictException(
        `這個 Email 已經註冊過了。請先用原本的方式登入，再到帳號頁連結 ${PROVIDER_NAMES[identity.provider]}`,
      );
    let user: User;
    try {
      user = await this.db.transaction(async (manager) => {
        const existing = await manager.findOne(User, {
          where: { email },
          lock: { mode: 'pessimistic_write' },
        });
        if (existing && !ownsEmail) throw conflict();
        const owner = existing
          ? await claim(manager, existing)
          : await manager.save(
              User,
              manager.create(User, {
                email,
                password: null,
                nickname: `會員${randomInt(100_000, 1_000_000)}`,
                ...(ownsEmail ? { emailVerifiedAt: new Date() } : verifyToken),
              }),
            );
        await manager.insert(UserIdentity, {
          userId: owner.id,
          provider: identity.provider,
          subject: identity.subject,
        });
        return owner;
      });
    } catch (error) {
      if (!isUniqueViolation(error) && !(error instanceof ConflictException)) {
        throw error;
      }
      // 同一人同時送出兩次時，另一個請求已經建好帳號
      const winner = await this.findUser(identity);
      if (!winner) throw conflict();
      return this.auth.issue(winner);
    }
    // 與 Email 註冊相同，不等待寄信
    if (!user.emailVerifiedAt) void this.auth.sendVerifyLink(email, token);
    return this.auth.issue(user);
  }
}

/**
 * 信箱的主人用第三方登入找回既有帳號。
 * 若帳號從沒驗證過 Email，可能是別人先用這個 Email 註冊的，所以讓原本的所有登入方式失效。
 */
async function claim(manager: EntityManager, user: User): Promise<User> {
  if (user.emailVerifiedAt) return user;
  await manager.delete(UserIdentity, { userId: user.id });
  await manager.update(User, user.id, {
    password: null,
    tokenVersion: () => '"tokenVersion" + 1',
    emailVerifiedAt: new Date(),
    verifyTokenHash: null,
    verifyTokenExpiresAt: null,
    resetTokenHash: null,
    resetTokenExpiresAt: null,
  });
  return manager.findOneByOrFail(User, { id: user.id });
}

async function readLoginMethods(
  manager: EntityManager,
  userId: number,
): Promise<LoginMethods> {
  const { password } = await manager.findOneOrFail(User, {
    where: { id: userId },
    select: { id: true, password: true },
  });
  const identities = await manager.find(UserIdentity, {
    where: { userId },
    order: { provider: 'ASC' },
  });
  return {
    password: password !== null,
    linked: identities.map(({ provider }) => provider),
  };
}

function belongsToOther({ provider }: Ticket): ConflictException {
  return new ConflictException(
    `這個 ${PROVIDER_NAMES[provider]} 帳號已經屬於另一個會員帳號`,
  );
}

/** 與登入用的 JWT 不同密鑰，兩者不能互相冒用 */
function ticketSecret(): string {
  return `${readAppEnv().jwtSecret}:oauth-ticket`;
}
