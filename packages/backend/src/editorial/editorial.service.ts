import type {
  CompanyDetail,
  EditorialContent,
  RoleDetail,
  RoleRef,
} from '@careerpilot/shared';
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { DEPARTMENT_CATEGORIES } from './department-categories.data';
import { type PayloadOf, toCompanyDepartments } from './to-company-departments';

/** 公開頁面用的編輯內容，只回傳已核可者。審核在 AdminEditorialService。 */
@Injectable()
export class EditorialService {
  constructor(private readonly db: DataSource) {}

  /** 呼叫端需先確認公司為 ACTIVE */
  async forCompany(
    companyId: number,
  ): Promise<
    Pick<CompanyDetail, 'departments' | 'hiringGuides' | 'guide' | 'notes'>
  > {
    const items = await this.published(`"companyId" = $1`, companyId);
    const [departments] = payloads(items, 'DEPARTMENTS');
    const [guide] = payloads(items, 'COMPANY_GUIDE');
    const [notes] = payloads(items, 'COMPANY_NOTES');
    return {
      departments: departments
        ? toCompanyDepartments(departments, await this.relatedRoles())
        : null,
      hiringGuides: payloads(items, 'HIRING_GUIDE'),
      guide: guide ? toCompanyGuide(guide) : null,
      notes: notes ? toCompanyNotes(notes) : null,
    };
  }

  async forRole(slug: string): Promise<Pick<RoleDetail, 'prep'>> {
    const items = await this.published(`$1 = ANY("roleSlugs")`, slug);
    return { prep: payloads(items, 'ROLE_PREP')[0] ?? null };
  }

  /** 依匯入順序 */
  private published(
    condition: string,
    param: string | number,
  ): Promise<EditorialContent[]> {
    return this.db.query<EditorialContent[]>(
      `SELECT kind, payload FROM editorial_items
       WHERE status = 'PUBLISHED' AND ${condition}
       ORDER BY id`,
      [param],
    );
  }

  private relatedRoles(): Promise<RoleRef[]> {
    return this.db.query<RoleRef[]>(
      `SELECT slug, name FROM job_roles WHERE slug = ANY($1)`,
      [DEPARTMENT_CATEGORIES.flatMap(({ roleSlugs }) => roleSlugs)],
    );
  }
}

function payloads<K extends EditorialContent['kind']>(
  items: EditorialContent[],
  kind: K,
): Array<PayloadOf<K>> {
  return items
    .filter((item) => item.kind === kind)
    .map(({ payload }) => payload as PayloadOf<K>);
}

/** factsUsed 供審核員核對，公開時只留不重複的來源 */
function toCompanyGuide({
  factsUsed,
  ...guide
}: PayloadOf<'COMPANY_GUIDE'>): NonNullable<CompanyDetail['guide']> {
  return {
    ...guide,
    sources: [...new Set(factsUsed.map(({ sourceUrl }) => sourceUrl))],
  };
}

/** evidence 供審核員核對，不公開 */
function toCompanyNotes({
  notes,
  writtenAt,
}: PayloadOf<'COMPANY_NOTES'>): NonNullable<CompanyDetail['notes']> {
  return {
    notes: notes.map(({ topic, department, title, body, sources }) => ({
      topic,
      department,
      title,
      body,
      sources,
    })),
    writtenAt,
  };
}
