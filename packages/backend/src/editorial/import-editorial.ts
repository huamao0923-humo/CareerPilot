import { type EntityManager, In } from 'typeorm';
import { Company } from '../companies/company.entity';
import { JobRole } from '../roles/job-role.entity';
import {
  contentHash,
  type EditorialEntry,
  type EditorialFiles,
  parseEditorialFiles,
} from './editorial-files';
import { EditorialItem } from './editorial-item.entity';

export interface EditorialImportResult {
  added: number;
  updated: number;
  unchanged: number;
  deleted: number;
  skipped: string[];
}

/** 需在交易中執行。任何一筆有問題就全部不寫入，並列出所有問題。 */
export async function importEditorial(
  manager: EntityManager,
  files: EditorialFiles,
): Promise<EditorialImportResult> {
  const { entries, skipped, problems } = parseEditorialFiles(files);

  const companies = await manager.find(Company, {
    select: { id: true, stockCode: true, taxId: true },
    where: [
      { stockCode: In(entries.flatMap((entry) => entry.stockCode ?? [])) },
      { taxId: In(entries.flatMap((entry) => entry.taxId ?? [])) },
    ],
  });
  const byStockCode = new Map(
    companies.map(({ stockCode, id }) => [stockCode, id]),
  );
  const byTaxId = new Map(companies.map(({ taxId, id }) => [taxId, id]));
  const companyIdOf = ({
    stockCode,
    taxId,
  }: Pick<EditorialEntry, 'stockCode' | 'taxId'>) =>
    (stockCode !== null
      ? byStockCode.get(stockCode)
      : taxId && byTaxId.get(taxId)) || null;
  const roles = await manager.find(JobRole, { select: { slug: true } });
  const knownSlugs = new Set(roles.map(({ slug }) => slug));
  for (const { stockCode, taxId, roleSlugs, label } of entries) {
    if ((stockCode ?? taxId) && !companyIdOf({ stockCode, taxId })) {
      problems.push(
        stockCode
          ? `${label}：找不到股票代號「${stockCode}」`
          : `${label}：找不到統一編號「${taxId}」`,
      );
    }
    for (const slug of roleSlugs) {
      if (!knownSlugs.has(slug)) {
        problems.push(`${label}：找不到職務「${slug}」`);
      }
    }
  }
  if (problems.length > 0) {
    throw new Error(
      `編輯內容有 ${problems.length} 個問題，沒有匯入任何資料：\n${problems.join('\n')}`,
    );
  }

  // 鎖住既有項目，避免審核員同時核可而蓋掉彼此的狀態
  const existing = await manager.find(EditorialItem, {
    select: {
      id: true,
      kind: true,
      itemKey: true,
      contentHash: true,
      status: true,
    },
    order: { id: 'ASC' },
    lock: { mode: 'pessimistic_write' },
  });
  const keyOf = (item: Pick<EditorialItem, 'kind' | 'itemKey'>) =>
    `${item.kind} ${item.itemKey}`;
  const remaining = new Map(existing.map((item) => [keyOf(item), item]));

  const added: Array<Partial<EditorialItem>> = [];
  let updated = 0;
  let unchanged = 0;
  for (const { kind, itemKey, roleSlugs, payload, ...entry } of entries) {
    const companyId = companyIdOf(entry);
    const content = { companyId, roleSlugs, payload };
    const values = { ...content, contentHash: contentHash(content) };
    const key = keyOf({ kind, itemKey });
    const old = remaining.get(key);
    remaining.delete(key);
    if (!old) {
      added.push({ kind, itemKey, ...values });
    } else if (old.contentHash === values.contentHash) {
      unchanged++;
    } else {
      await manager.save(EditorialItem, {
        id: old.id,
        ...values,
        // 已下架的維持下架，不因重新匯入而恢復
        status: old.status === 'PUBLISHED' ? 'PENDING' : old.status,
      });
      updated++;
    }
  }
  await manager.insert(EditorialItem, added);

  const removed = [...remaining.values()].filter(
    ({ status }) => status !== 'WITHDRAWN',
  );
  await manager.delete(EditorialItem, { id: In(removed.map(({ id }) => id)) });

  return {
    added: added.length,
    updated,
    unchanged,
    deleted: removed.length,
    skipped,
  };
}
