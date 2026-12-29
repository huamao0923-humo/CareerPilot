import type { Me, Role } from '@careerpilot/shared';

export const ROLE_LABEL: Record<Role, string> = {
  USER: '會員',
  MODERATOR: '審核員',
  ADMIN: '管理員',
  OWNER: '最高管理員',
};

type WithRole = Pick<Me, 'role'> | null | undefined;

/** 可以進後台的人；只決定畫面顯示，權限由後端檢查 */
export function isStaff(user: WithRole): boolean {
  return user?.role === 'MODERATOR' || isAdmin(user);
}

/** 管理員與最高管理員 */
export function isAdmin(user: WithRole): boolean {
  return user?.role === 'ADMIN' || user?.role === 'OWNER';
}
