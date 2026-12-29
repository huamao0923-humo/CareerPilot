import type { EntityManager } from 'typeorm';
import { Company } from '../companies/company.entity';
import { keepEditedFields } from '../companies/keep-edited-fields';
import { OfficialSalary } from '../companies/official-salary.entity';
import { OccupationWage } from '../roles/occupation-wage.entity';
import { MOPS_SALARIES } from './mops-salaries';
import {
  type CompanyRow,
  parseCompany,
  parseSalary,
  parseWage,
  type SalaryRow,
  type WageRow,
} from './parsers';
import {
  fetchRows,
  fetchWageRows,
  MARKET_SOURCES,
  MIN_WAGES_PER_INDUSTRY,
  WAGE_DATASETS,
} from './sources';

export interface OfficialData {
  companies: CompanyRow[];
  salaries: SalaryRow[];
  /** 開放資料檔漏列、改取自公開資訊觀測站的薪資 */
  mopsSalaries: SalaryRow[];
  wages: WageRow[];
}

export function requireRows<T>(label: string, rows: T[], min: number): T[] {
  if (rows.length < min) {
    throw new Error(
      `${label}只有 ${rows.length} 筆可用資料，低於預期的 ${min} 筆，已中止匯入`,
    );
  }
  return rows;
}

/** 全部下載並檢查完才回傳，任何一個來源異常都不會寫入資料庫。 */
export async function fetchOfficialData(): Promise<OfficialData> {
  const [markets, wages] = await Promise.all([
    Promise.all(
      MARKET_SOURCES.map(async (source) => {
        const [companyRows, salaryRows] = await Promise.all([
          fetchRows(source.companiesUrl),
          fetchRows(source.salariesUrl),
        ]);
        return {
          companies: requireRows(
            `${source.market} 公司主檔`,
            companyRows
              .map((row) => parseCompany(row, source.market))
              .filter((row) => row !== null),
            source.minCompanies,
          ),
          salaries: requireRows(
            `${source.market} 非主管薪資`,
            salaryRows.map(parseSalary).filter((row) => row !== null),
            source.minSalaries,
          ),
        };
      }),
    ),
    Promise.all(
      WAGE_DATASETS.map(async (dataset) =>
        requireRows(
          `勞動部${dataset.name}職類薪資`,
          (await fetchWageRows(dataset.id))
            .map((row) => parseWage(row, dataset))
            .filter((row) => row !== null),
          MIN_WAGES_PER_INDUSTRY,
        ),
      ),
    ),
  ]);
  return {
    companies: markets.flatMap(({ companies }) => companies),
    salaries: markets.flatMap(({ salaries }) => salaries),
    mopsSalaries: MOPS_SALARIES,
    wages: wages.flat(),
  };
}

/** 需在交易中執行。回傳找不到對應公司而略過的薪資筆數。 */
export async function saveOfficialData(
  manager: EntityManager,
  { companies, salaries, mopsSalaries, wages }: OfficialData,
): Promise<{ skippedSalaries: number }> {
  // 換過股票代號的公司以統編認出來，否則會被當成新公司而與舊資料的統編衝突
  await manager.query(
    `UPDATE companies c SET "stockCode" = n.code
     FROM unnest($1::text[], $2::text[]) AS n("taxId", code)
     WHERE c."taxId" = n."taxId" AND c."stockCode" IS DISTINCT FROM n.code`,
    [
      companies.map(({ taxId }) => taxId),
      companies.map(({ stockCode }) => stockCode),
    ],
  );
  await manager.upsert(Company, await keepEditedFields(manager, companies), [
    'stockCode',
  ]);

  const saved = await manager.find(Company, {
    select: { id: true, stockCode: true },
  });
  const ids = new Map(saved.map(({ stockCode, id }) => [stockCode, id]));
  const withCompany = (rows: SalaryRow[], source: OfficialSalary['source']) =>
    rows.flatMap(({ stockCode, ...salary }) => {
      const companyId = ids.get(stockCode);
      return companyId ? [{ companyId, ...salary, source }] : [];
    });
  const salaryRows = withCompany(salaries, 'OPENAPI');
  // 補充檔更正後要能更新，所以先清掉再整批寫入
  await manager.delete(OfficialSalary, { source: 'MOPS' });
  await manager.upsert(OfficialSalary, salaryRows, ['companyId', 'year']);
  // 不覆寫已有的資料：開放資料檔有的，一律以開放資料檔為準
  await manager
    .createQueryBuilder()
    .insert()
    .into(OfficialSalary)
    .values(withCompany(mopsSalaries, 'MOPS'))
    .orIgnore()
    .execute();

  await manager.upsert(OccupationWage, wages, [
    'year',
    'industryCode',
    'occupation',
  ]);
  return { skippedSalaries: salaries.length - salaryRows.length };
}
