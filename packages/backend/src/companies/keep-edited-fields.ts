import type { CompanyEditableField } from '@careerpilot/shared';
import type { EntityManager } from 'typeorm';
import type { Company } from './company.entity';

type EditedCompany = Pick<
  Company,
  'taxId' | 'editedFields' | CompanyEditableField
>;

/** 匯入前呼叫：管理員在後台改過的欄位沿用資料庫的值 */
export async function keepEditedFields<T extends { taxId: string | null }>(
  manager: EntityManager,
  rows: T[],
): Promise<T[]> {
  const edited = await manager.query<EditedCompany[]>(
    `SELECT "taxId", "editedFields", name, "shortName", industry, "websiteUrl"
     FROM companies WHERE "editedFields" <> '{}' AND "taxId" IS NOT NULL`,
  );
  const byTaxId = new Map(edited.map((company) => [company.taxId, company]));
  return rows.map((row) => {
    const company = byTaxId.get(row.taxId);
    if (!company) return row;
    const kept = company.editedFields.map((field) => [field, company[field]]);
    return { ...row, ...(Object.fromEntries(kept) as Partial<T>) };
  });
}
