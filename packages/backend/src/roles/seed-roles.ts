import type { EntityManager } from 'typeorm';
import { JobRole } from './job-role.entity';
import { JOB_ROLES } from './job-roles.data';
import { OccupationWage } from './occupation-wage.entity';

/** 可重複執行：以 slug 更新或新增。需先匯入勞動部資料，才能確認職類名稱仍存在。 */
export async function seedRoles(manager: EntityManager): Promise<number> {
  const occupations = await manager
    .createQueryBuilder(OccupationWage, 'wage')
    .select('DISTINCT wage.occupation', 'occupation')
    .getRawMany<{ occupation: string }>();
  const known = new Set(occupations.map(({ occupation }) => occupation));
  const unknown = JOB_ROLES.filter(
    ({ occupationName }) => occupationName && !known.has(occupationName),
  );
  if (unknown.length > 0) {
    throw new Error(
      `勞動部資料中找不到以下職類，請先執行 import:official 或更新對照：${unknown
        .map(({ name, occupationName }) => `${name}（${occupationName}）`)
        .join('、')}`,
    );
  }
  await manager.upsert(JobRole, JOB_ROLES, ['slug']);
  return JOB_ROLES.length;
}
