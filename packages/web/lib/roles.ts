import type { RoleItem } from '@careerpilot/shared';

/** 投稿時找不到相符職務的選項，不是一個職務，所以沒有自己的薪資頁 */
export const OTHER_ROLE_SLUG = 'other';

export const withoutOther = (roles: RoleItem[]) => roles.filter(({ slug }) => slug !== OTHER_ROLE_SLUG);

/** 依相符程度排序：名稱相同、名稱開頭、名稱包含、別名、類別。「其他職務」固定留在最後。 */
export function searchRoles(roles: RoleItem[], query: string): RoleItem[] {
  const term = query.trim().toLowerCase();
  const includes = (text: string) => text.toLowerCase().includes(term);
  const rank = ({ slug, name, aliases, category }: RoleItem) => {
    const lower = name.toLowerCase();
    if (slug === OTHER_ROLE_SLUG) return 5;
    if (lower === term) return 0;
    if (lower.startsWith(term)) return 1;
    if (includes(name)) return 2;
    if (aliases.some(includes)) return 3;
    return includes(category) ? 4 : null;
  };
  return roles
    .flatMap((role) => {
      const order = rank(role);
      return order === null ? [] : [{ role, order }];
    })
    .sort((a, b) => a.order - b.order)
    .map(({ role }) => role);
}
