'use client';

import { useState } from 'react';
import type { RoleItem } from '@careerpilot/shared';
import { Combobox } from '@/components/ui/combobox';
import { OTHER_ROLE_SLUG, searchRoles } from '@/lib/roles';

interface RolePickerProps {
  id: string;
  /** GET /roles 的結果，由頁面取得後傳入 */
  roles: RoleItem[];
  /** 選取的 slug */
  value: string | null;
  onChange: (slug: string | null) => void;
  required?: boolean;
  'aria-label'?: string;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
}

export function RolePicker({ roles, value, onChange, ...inputProps }: RolePickerProps) {
  const [query, setQuery] = useState(() => roles.find((role) => role.slug === value)?.name ?? '');
  // 已選取時顯示全部，方便直接改選別的職務
  const matches = searchRoles(roles, value ? '' : query);

  return (
    <Combobox
      {...inputProps}
      placeholder="例如：會計、業務、門市"
      query={query}
      onQueryChange={(next) => {
        setQuery(next);
        if (value) onChange(null);
      }}
      items={matches}
      getKey={(role) => role.slug}
      renderItem={(role) => role.slug === OTHER_ROLE_SLUG ? (
        <span>
          找不到相符的？選「<span className="font-medium">{role.name}</span>」
        </span>
      ) : (
        <span className="flex items-baseline justify-between gap-3">
          <span className="font-medium text-foreground">{role.name}</span>
          <span className="shrink-0 text-xs text-muted-foreground">{role.category}</span>
        </span>
      )}
      onSelect={(role) => {
        setQuery(role.name);
        onChange(role.slug);
      }}
      emptyMessage="找不到這個職稱，換個說法試試"
    />
  );
}
