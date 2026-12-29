import type { EntityManager } from 'typeorm';
import { registerKey } from './register-key';

const BATCH = 10_000;
/** 全國約 72 萬家；少很多就是檔案不完整 */
const MIN_ROWS = 600_000;

interface Row {
  taxId: string;
  name: string;
  searchKey: string;
  industry: string | null;
  capital: string | null;
}

/** 一行一家：統編、名稱、產業、資本額，以 Tab 分隔 */
export function parseRegisterLine(line: string): Row {
  const [taxId, name, industry, capital, ...rest] = line.split('\t');
  if (
    !/^\d{8}$/.test(taxId) ||
    !name ||
    name.length > 200 ||
    !/^\d*$/.test(capital ?? 'x') ||
    rest.length > 0
  ) {
    throw new Error(`看不懂的登記資料：${line.slice(0, 80)}`);
  }
  return {
    taxId,
    name,
    searchKey: registerKey(name),
    industry: industry || null,
    capital: capital || null,
  };
}

/** 需在交易中執行。以這一份檔案為準：更新有變動的、刪除已不在登記檔的。 */
export async function importRegister(
  manager: EntityManager,
  lines: AsyncIterable<string> | Iterable<string>,
  minRows = MIN_ROWS,
): Promise<number> {
  await manager.query(
    `CREATE TEMP TABLE register_import (LIKE registered_companies) ON COMMIT DROP`,
  );
  let rows: Row[] = [];
  let total = 0;
  const flush = async () => {
    await manager.query(
      `INSERT INTO register_import ("taxId", name, "searchKey", industry, capital)
       SELECT "taxId", name, "searchKey", industry, capital
       FROM jsonb_to_recordset($1::jsonb) AS r(
         "taxId" text, name text, "searchKey" text, industry text, capital bigint)`,
      [JSON.stringify(rows)],
    );
    total += rows.length;
    rows = [];
  };
  for await (const line of lines) {
    if (!line) continue;
    rows.push(parseRegisterLine(line));
    if (rows.length === BATCH) await flush();
  }
  await flush();
  if (total < minRows) {
    throw new Error(`登記資料只有 ${total} 家，沒有匯入`);
  }
  await manager.query(`ALTER TABLE register_import ADD PRIMARY KEY ("taxId")`);
  await manager.query(
    `DELETE FROM registered_companies r
     WHERE NOT EXISTS (SELECT 1 FROM register_import i WHERE i."taxId" = r."taxId")`,
  );
  await manager.query(
    `INSERT INTO registered_companies AS r ("taxId", name, "searchKey", industry, capital)
     SELECT "taxId", name, "searchKey", industry, capital FROM register_import
     ON CONFLICT ("taxId") DO UPDATE SET
       name = excluded.name, "searchKey" = excluded."searchKey",
       industry = excluded.industry, capital = excluded.capital
     WHERE (r.name, r."searchKey", r.industry, r.capital)
       IS DISTINCT FROM (excluded.name, excluded."searchKey", excluded.industry, excluded.capital)`,
  );
  return total;
}
