import { ConflictException, NotFoundException } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { User } from './user.entity';

/** 停用或恢復一般會員；審核員以上要先取消身分。需在交易中執行 */
export async function setSuspended(
  manager: EntityManager,
  userId: number,
  suspended: boolean,
): Promise<void> {
  const user = await manager.findOne(User, {
    where: { id: userId },
    lock: { mode: 'pessimistic_write' },
  });
  if (!user) throw new NotFoundException('找不到這個會員');
  if (user.role !== 'USER') {
    throw new ConflictException('這是審核員或管理員的帳號，請先取消身分');
  }
  if (suspended === (user.suspendedAt !== null)) {
    throw new ConflictException(
      suspended
        ? '這個帳號已經停用，請重新整理'
        : '這個帳號沒有停用，請重新整理',
    );
  }
  await manager.update(User, userId, {
    suspendedAt: suspended ? new Date() : null,
  });
}
