import { BadRequestException } from '@nestjs/common';
import { type EntityManager, In } from 'typeorm';
import { normalizeCompanyName, registerKey } from '../registry/register-key';
import { RegisteredCompany } from '../registry/registered-company.entity';
import { Company } from './company.entity';

/**
 * 新增與清理待審公司互斥，持有到交易結束：
 * 避免同名公司重複建立，也避免清掉另一個交易正要使用的公司。
 */
export async function lockPendingCompanies(
  manager: EntityManager,
): Promise<void> {
  await manager.query(
    `SELECT pg_advisory_xact_lock(hashtext('pending-companies'))`,
  );
}

/** 財政部登記中名稱相同的公司；同名超過一家時分不出是哪一家，視為沒有 */
async function findRegistered(
  manager: EntityManager,
  name: string,
): Promise<RegisteredCompany | null> {
  const sameKey = await manager.findBy(RegisteredCompany, {
    searchKey: registerKey(name),
  });
  const matches = sameKey.filter(
    (row) => normalizeCompanyName(row.name) === normalizeCompanyName(name),
  );
  return matches.length === 1 ? matches[0] : null;
}

/**
 * 統編、名稱、簡稱或股票代號與既有公司（含待審）相同就沿用，否則新增為 PENDING。
 * 名稱是登記的正式名稱時，帶入統編、產業與資本額。回傳公司 id。
 */
export async function findOrCreateCompany(
  manager: EntityManager,
  name: string,
  userId: number,
): Promise<number> {
  await lockPendingCompanies(manager);
  const registered = await findRegistered(manager, name);
  const [existing] = await manager.query<Array<{ id: number }>>(
    `SELECT id FROM (
       SELECT id, status, "stockCode" = $1 AS "codeMatches", "taxId" = $2 AS "taxIdMatches",
         lower(replace(name, '臺', '台')) = lower(replace($1, '臺', '台')) AS "nameMatches",
         lower(replace("shortName", '臺', '台')) = lower(replace($1, '臺', '台')) AS "shortNameMatches"
       FROM companies
     ) c
     WHERE "nameMatches" OR "shortNameMatches" OR "codeMatches" OR "taxIdMatches"
     ORDER BY "taxIdMatches" DESC NULLS LAST, "nameMatches" DESC, status, id LIMIT 1`,
    [name, registered?.taxId ?? null],
  );
  if (existing) return existing.id;
  const { identifiers } = await manager.insert(Company, {
    name: registered?.name ?? name,
    taxId: registered?.taxId,
    industry: registered?.industry,
    capital: registered?.capital ? Number(registered.capital) : null,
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
