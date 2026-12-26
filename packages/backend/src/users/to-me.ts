import type { Me } from '@careerpilot/shared';
import { openAccessUntil } from '../common/open-access';
import type { User } from './user.entity';

export function toMe(user: User): Me {
  const open = openAccessUntil();
  const accessUntil =
    open && (!user.accessUntil || open > user.accessUntil)
      ? open
      : user.accessUntil;
  return {
    id: user.id,
    email: user.email,
    nickname: user.nickname,
    role: user.role,
    accessUntil: accessUntil?.toISOString() ?? null,
    emailVerified: !!user.emailVerifiedAt,
  };
}
