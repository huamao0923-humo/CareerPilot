import type { User } from './user.entity';

type WithRole = Pick<User, 'role'> | null | undefined;

/** 審核員、管理員與最高管理員都能審核內容、看所有面試心得全文 */
export function isStaff(user: WithRole): boolean {
  return user?.role === 'MODERATOR' || isAdmin(user);
}

/** 管理員與最高管理員 */
export function isAdmin(user: WithRole): boolean {
  return user?.role === 'ADMIN' || user?.role === 'OWNER';
}
