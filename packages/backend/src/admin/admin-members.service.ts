import type {
  AdminMember,
  MemberAction,
  Paginated,
  Role,
} from '@careerpilot/shared';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DataSource, type EntityManager } from 'typeorm';
import { likeTerm } from '../common/like';
import { paginate } from '../common/query.dto';
import { ModerationLog } from '../moderation/moderation-log.entity';
import { setSuspended } from '../users/suspend';
import { User } from '../users/user.entity';
import type {
  AdminMembersQuery,
  AuthorActionDto,
  MemberActionDto,
} from './admin.dto';

type RoleAction = Exclude<MemberAction['action'], 'SUSPEND' | 'UNSUSPEND'>;

/** 最高管理員只能從命令列設定，所以不在這裡 */
const ROLE_CHANGES: Record<
  RoleAction,
  { from: Role[]; to: Role; ownerOnly?: true }
> = {
  GRANT_MODERATOR: { from: ['USER'], to: 'MODERATOR' },
  REVOKE_MODERATOR: { from: ['MODERATOR'], to: 'USER' },
  GRANT_ADMIN: { from: ['USER', 'MODERATOR'], to: 'ADMIN', ownerOnly: true },
  REVOKE_ADMIN: { from: ['ADMIN'], to: 'USER', ownerOnly: true },
};

@Injectable()
export class AdminMembersService {
  constructor(private readonly db: DataSource) {}

  async list(query: AdminMembersQuery): Promise<Paginated<AdminMember>> {
    const users = this.db
      .getRepository(User)
      .createQueryBuilder('u')
      .orderBy('u.id', 'DESC')
      .take(query.limit)
      .skip((query.page - 1) * query.limit);
    if (query.q) {
      users.andWhere(
        `(u.email ILIKE :term OR replace(u.nickname, '臺', '台') ILIKE :term)`,
        { term: `%${likeTerm(query.q)}%` },
      );
    }
    if (query.filter === 'STAFF') users.andWhere(`u.role <> 'USER'`);
    if (query.filter === 'SUSPENDED') {
      users.andWhere('u.suspendedAt IS NOT NULL');
    }
    const [data, total] = await users.getManyAndCount();
    return paginate(data.map(toAdminMember), total, query);
  }

  async get(id: number): Promise<AdminMember> {
    const user = await this.db.getRepository(User).findOneBy({ id });
    if (!user) throw new NotFoundException('找不到這個會員');
    return toAdminMember(user);
  }

  act(
    admin: User,
    id: number,
    { action, note }: MemberActionDto,
  ): Promise<AdminMember> {
    if (action === 'SUSPEND') requireReason(note);
    return this.db.transaction(async (manager) => {
      if (id === admin.id) {
        throw new ConflictException('不能變更自己的帳號');
      }
      if (action === 'SUSPEND' || action === 'UNSUSPEND') {
        await setSuspended(manager, id, action === 'SUSPEND');
      } else {
        await changeRole(manager, admin, id, action);
      }
      await manager.insert(ModerationLog, {
        memberId: id,
        moderatorId: admin.id,
        action,
        note: note || null,
      });
      return toAdminMember(await manager.findOneByOrFail(User, { id }));
    });
  }

  /** 以一篇投稿或一則問答指定作者；回應與紀錄都不寫是哪個帳號 */
  actOnAuthor(
    adminId: number,
    { action, targetType, id, note }: AuthorActionDto,
  ): Promise<{ suspended: boolean }> {
    const suspended = action === 'SUSPEND';
    if (suspended) requireReason(note);
    const isQa = targetType === 'QA';
    return this.db.transaction(async (manager) => {
      // 刪除帳號時依序鎖投稿、使用者、問答；這裡用同樣的順序，避免互相等待
      const [content] = await manager.query<Array<{ userId: number }>>(
        isQa
          ? 'SELECT "userId" FROM qa_posts WHERE id = $1'
          : 'SELECT "userId" FROM submissions WHERE id = $1 FOR KEY SHARE',
        [id],
      );
      if (!content) throw new NotFoundException('找不到這則內容');
      await setSuspended(manager, content.userId, suspended);
      await manager.insert(ModerationLog, {
        [isQa ? 'qaPostId' : 'submissionId']: id,
        moderatorId: adminId,
        action,
        note: note || null,
      });
      return { suspended };
    });
  }
}

function requireReason(note: string | undefined): void {
  if (!note) throw new BadRequestException(['停用帳號需要填寫原因']);
}

async function changeRole(
  manager: EntityManager,
  admin: User,
  id: number,
  action: RoleAction,
): Promise<void> {
  const { from, to, ownerOnly } = ROLE_CHANGES[action];
  if (ownerOnly && admin.role !== 'OWNER') {
    throw new ForbiddenException('只有最高管理員能設定或取消管理員');
  }
  const user = await manager.findOne(User, {
    where: { id },
    lock: { mode: 'pessimistic_write' },
  });
  if (!user) throw new NotFoundException('找不到這個會員');
  if (!from.includes(user.role)) {
    throw new ConflictException('這個帳號目前的身分不能執行這個動作');
  }
  // 沒驗證過的 Email 可能是別人冒用註冊的
  if (to !== 'USER' && (!user.emailVerifiedAt || user.suspendedAt)) {
    throw new ConflictException(
      '只有已驗證 Email、沒有停用的帳號能設為審核員或管理員',
    );
  }
  await manager.update(User, id, { role: to });
}

function toAdminMember(user: User): AdminMember {
  return {
    id: user.id,
    email: user.email,
    nickname: user.nickname,
    role: user.role,
    emailVerified: !!user.emailVerifiedAt,
    createdAt: user.createdAt.toISOString(),
    suspendedAt: user.suspendedAt?.toISOString() ?? null,
    submissionCount: user.submissionCount,
    qaPostCount: user.qaPostCount,
  };
}
