'use client';

import { useId } from 'react';
import { useRouter } from 'next/navigation';
import type { RoleItem } from '@careerpilot/shared';
import { withoutOther } from '@/lib/roles';
import { RolePicker } from './RolePicker';

/** 選到職務就前往該職務的薪資頁。 */
export function RoleSearchBox({ roles }: { roles: RoleItem[] }) {
  const id = useId();
  const router = useRouter();
  return (
    <RolePicker
      id={id}
      roles={withoutOther(roles)}
      value={null}
      onChange={(slug) => slug && router.push(`/salary/roles/${slug}`)}
      aria-label="搜尋職務"
    />
  );
}
