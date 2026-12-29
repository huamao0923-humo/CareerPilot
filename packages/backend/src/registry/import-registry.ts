import type { CompanySize, Market } from '@careerpilot/shared';
import { readFileSync } from 'fs';
import { join } from 'path';
import type { EntityManager } from 'typeorm';
import { keepEditedFields } from '../companies/keep-edited-fields';
import { parseWebsite } from '../official-data/parsers';

/** 上市櫃公司的基本資料由 import:official 負責，清冊只帶規模 */
export interface RegistryCompany {
  taxId: string;
  stockCode: string | null;
  market: Market | null;
  name: string;
  shortName?: string;
  industry?: string | null;
  capital?: number | null;
  address?: string | null;
  website?: string | null;
  size: CompanySize | null;
}

export interface RegistryImportResult {
  added: number;
  updated: number;
  sized: number;
  missingListed: number;
}

export function readRegistry(): RegistryCompany[] {
  const file = JSON.parse(
    readFileSync(join(__dirname, 'data', 'company-registry.json'), 'utf8'),
  ) as { companies: RegistryCompany[] };
  // 由「不足額」名單推估的規模先不公開，避免像在點名這些公司
  return file.companies.map((company) =>
    company.size?.basis === 'QUOTA' ? { ...company, size: null } : company,
  );
}

const isListed = ({ market }: RegistryCompany) =>
  market === 'TWSE' || market === 'TPEX';

/** 需在交易中執行。可重複執行；不刪除公司，也不改上市櫃公司的基本資料。 */
export async function importRegistry(
  manager: EntityManager,
  companies: RegistryCompany[],
): Promise<RegistryImportResult> {
  const invalid = companies.filter(
    ({ taxId }) => !/^\d{8}$/.test(taxId) || taxId === '00000000',
  );
  if (
    invalid.length > 0 ||
    new Set(companies.map((c) => c.taxId)).size !== companies.length
  ) {
    throw new Error('公司清冊的統一編號有誤或重複，沒有匯入任何資料');
  }

  const others = companies
    .filter((company) => !isListed(company))
    .map(({ website, ...company }) => ({
      ...company,
      websiteUrl: parseWebsite(website ?? ''),
    }));
  const rows = `jsonb_to_recordset($1::jsonb) AS r(
    "taxId" text, "stockCode" text, market text, name text, "shortName" text,
    industry text, capital bigint, address text, "websiteUrl" text)`;

  // 網友新增過的同名公司補上統編，之後就是同一筆，不會重複
  await manager.query(
    `UPDATE companies c SET "taxId" = r."taxId", status = 'ACTIVE'
     FROM ${rows}
     WHERE c."taxId" IS NULL AND c."stockCode" IS NULL
       AND replace(c.name, '臺', '台') = replace(r.name, '臺', '台')
       AND NOT EXISTS (SELECT 1 FROM companies o WHERE o."taxId" = r."taxId")`,
    [JSON.stringify(others)],
  );
  const saved = await manager.query<Array<{ added: boolean }>>(
    `INSERT INTO companies (
       "taxId", "stockCode", market, name, "shortName", industry, capital, address, "websiteUrl", status
     )
     SELECT "taxId", "stockCode", market, name, "shortName", industry, capital, address, "websiteUrl", 'ACTIVE'
     FROM ${rows}
     ON CONFLICT ("taxId") DO UPDATE SET
       "stockCode" = excluded."stockCode", market = excluded.market,
       name = excluded.name, "shortName" = excluded."shortName",
       industry = excluded.industry, capital = excluded.capital,
       address = excluded.address,
       "websiteUrl" = coalesce(excluded."websiteUrl", companies."websiteUrl"),
       status = 'ACTIVE', "updatedAt" = now()
     WHERE companies.market IS DISTINCT FROM 'TWSE'
       AND companies.market IS DISTINCT FROM 'TPEX'
     RETURNING xmax = 0 AS added`,
    [JSON.stringify(await keepEditedFields(manager, others))],
  );

  // 不在這一版清冊、或這一版沒有依據的公司，舊的規模要清掉
  const sizes = companies.flatMap(({ taxId, size }) =>
    size ? [{ taxId, ...size }] : [],
  );
  await manager.query(
    `UPDATE companies SET "sizeBand" = NULL, "sizeBasis" = NULL, "sizeAsOf" = NULL
     WHERE "sizeBand" IS NOT NULL AND ("taxId" IS NULL OR "taxId" <> ALL($1))`,
    [sizes.map(({ taxId }) => taxId)],
  );
  await manager.query(
    `UPDATE companies c SET "sizeBand" = r.band, "sizeBasis" = r.basis, "sizeAsOf" = r."asOf"
     FROM jsonb_to_recordset($1::jsonb) AS r("taxId" text, band text, basis text, "asOf" text)
     WHERE c."taxId" = r."taxId"`,
    [JSON.stringify(sizes)],
  );
  const [{ sized }] = await manager.query<[{ sized: number }]>(
    `SELECT count(*)::int AS sized FROM companies WHERE "sizeBand" IS NOT NULL`,
  );

  const listed = companies.filter(isListed).map(({ taxId }) => taxId);
  const [{ found }] = await manager.query<[{ found: number }]>(
    `SELECT count(*)::int AS found FROM companies WHERE "taxId" = ANY($1)`,
    [listed],
  );
  const added = saved.filter((row) => row.added).length;
  return {
    added,
    updated: saved.length - added,
    sized,
    missingListed: listed.length - found,
  };
}
