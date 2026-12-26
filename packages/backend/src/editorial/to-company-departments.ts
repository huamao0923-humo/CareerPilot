import type {
  CompanyDepartments,
  EditorialContent,
  RoleRef,
} from '@careerpilot/shared';
import { DEPARTMENT_CATEGORIES } from './department-categories.data';

export type PayloadOf<K extends EditorialContent['kind']> = Extract<
  EditorialContent,
  { kind: K }
>['payload'];

/** 依固定順序分組，未歸類的部門排最後 */
export function toCompanyDepartments(
  { departments, ...source }: PayloadOf<'DEPARTMENTS'>,
  roles: RoleRef[],
): CompanyDepartments {
  const roleBySlug = new Map(roles.map((role) => [role.slug, role]));
  const groups: CompanyDepartments['groups'] = DEPARTMENT_CATEGORIES.map(
    ({ code, name, roleSlugs }) => ({
      category: { code, name },
      departments: departments
        .filter(({ categories }) => categories.includes(code))
        .map((department) => department.name),
      relatedRoles: roleSlugs.flatMap((slug) => roleBySlug.get(slug) ?? []),
    }),
  );
  groups.push({
    category: null,
    departments: departments
      .filter(({ categories }) => categories.length === 0)
      .map(({ name }) => name),
    relatedRoles: [],
  });
  return {
    ...source,
    groups: groups.filter((group) => group.departments.length > 0),
  };
}
