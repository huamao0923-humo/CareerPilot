import type { EntityManager } from 'typeorm';
import { Company } from './company.entity';

/**
 * 新增與清理待審公司互斥，持有到交易結束：
 * 避免同名公司重複建立，也避免清掉另一個交易正要使用的公司。
 */
async function lockPendingCompanies(manager: EntityManager): Promise<void> {
  await manager.query(
    `SELECT pg_advisory_xact_lock(hashtext('pending-companies'))`,
  );
}

/** 名稱、簡稱或股票代號與既有公司（含待審）相同就沿用，否則新增為 PENDING。回傳公司 id。 */
export async function findOrCreateCompany(
  manager: EntityManager,
  name: string,
  userId: number,
): Promise<number> {
  await lockPendingCompanies(manager);
  const [existing] = await manager.query<Array<{ id: number }>>(
    `SELECT id FROM (
       SELECT id, status, "stockCode" = $1 AS "codeMatches",
         lower(replace(name, '臺', '台')) = lower(replace($1, '臺', '台')) AS "nameMatches",
         lower(replace("shortName", '臺', '台')) = lower(replace($1, '臺', '台')) AS "shortNameMatches"
       FROM companies
     ) c
     WHERE "nameMatches" OR "shortNameMatches" OR "codeMatches"
     ORDER BY "nameMatches" DESC, status, id LIMIT 1`,
    [name],
  );
  if (existing) return existing.id;
  const { identifiers } = await manager.insert(Company, {
    name,
    createdByUserId: userId,
  });
  return (identifiers[0] as { id: number }).id;
}

/** 投稿刪除後，沒有其他投稿的待審公司不再需要 */
export async function deleteUnusedPendingCompanies(
  manager: EntityManager,
): Promise<void> {
  await lockPendingCompanies(manager);
  await manager.query(
    `DELETE FROM companies c
     WHERE c.status = 'PENDING'
       AND NOT EXISTS (SELECT 1 FROM submissions s WHERE s."companyId" = c.id)`,
  );
}
