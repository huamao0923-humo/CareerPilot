import { BadRequestException } from '@nestjs/common';
import { type EntityManager, In } from 'typeorm';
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

/** 選清單上的公司，或填新的公司名稱，兩者擇一 */
export function assertOneCompany(input: {
  companyId?: number;
  newCompanyName?: string;
}): void {
  if (!input.companyId === !input.newCompanyName) {
    throw new BadRequestException(['請選擇一家公司，或填寫新的公司名稱']);
  }
}

/** 審核員通過投稿或計入回報後，待審公司才公開 */
export async function activateCompanies(
  manager: EntityManager,
  ids: number[],
): Promise<void> {
  await manager.update(
    Company,
    { id: In(ids), status: 'PENDING' },
    { status: 'ACTIVE' },
  );
}

/** 投稿或回報刪除後，沒有人使用的待審公司不再需要 */
export async function deleteUnusedPendingCompanies(
  manager: EntityManager,
): Promise<void> {
  await lockPendingCompanies(manager);
  await manager.query(
    `DELETE FROM companies c
     WHERE c.status = 'PENDING'
       AND NOT EXISTS (SELECT 1 FROM submissions s WHERE s."companyId" = c.id)
       AND NOT EXISTS (SELECT 1 FROM progress_reports p WHERE p."companyId" = c.id)
       AND NOT EXISTS (SELECT 1 FROM workplace_reports w WHERE w."companyId" = c.id)`,
  );
}
