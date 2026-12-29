import type {
  AdminCompany,
  CompanyEditableField,
  Paginated,
} from '@careerpilot/shared';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DataSource, type EntityManager } from 'typeorm';
import { COMPANY_EDITABLE_FIELDS } from '../common/enums';
import { likeTerm } from '../common/like';
import { paginate } from '../common/query.dto';
import { MATCHES_TERM } from '../companies/companies.service';
import { Company } from '../companies/company.entity';
import { lockPendingCompanies } from '../companies/pending-companies';
import { ModerationLog } from '../moderation/moderation-log.entity';
import { parseWebsite } from '../official-data/parsers';
import type { AdminCompaniesQuery, EditCompanyDto } from './admin.dto';

/**
 * 待審公司只在審核員本來就看得到它時才列出：有沒退回的投稿，或會送審的回報。
 * 只出現在未同意計入的應徵紀錄時不列，否則等於透露有人在應徵那家。
 */
const VISIBLE = `(
  c.status = 'ACTIVE'
  OR EXISTS (
    SELECT 1 FROM submissions s WHERE s."companyId" = c.id AND s.status <> 'REJECTED')
  OR EXISTS (
    SELECT 1 FROM progress_reports p JOIN users u ON u.id = p."userId"
    WHERE p."companyId" = c.id AND p."shareInStats" AND p."reviewStatus" <> 'EXCLUDED'
      AND u."emailVerifiedAt" IS NOT NULL)
  OR EXISTS (
    SELECT 1 FROM workplace_reports w JOIN users u ON u.id = w."userId"
    WHERE w."companyId" = c.id AND w."reviewStatus" <> 'EXCLUDED'
      AND u."emailVerifiedAt" IS NOT NULL)
)`;

export const VISIBLE_PENDING_COMPANIES = `
  FROM companies c WHERE c.status = 'PENDING' AND ${VISIBLE}`;

const COLUMNS = `
  c.id, c.name, c."shortName", c."taxId", c."stockCode", c.market, c.industry,
  c."websiteUrl", c.status, c."editedFields"`;

const FIELD_LABEL: Record<CompanyEditableField, string> = {
  name: '名稱',
  shortName: '簡稱',
  industry: '產業',
  websiteUrl: '網址',
};

@Injectable()
export class AdminCompaniesService {
  constructor(private readonly db: DataSource) {}

  async list(query: AdminCompaniesQuery): Promise<Paginated<AdminCompany>> {
    const { status, limit, page } = query;
    const filter = `
      FROM companies c
      WHERE ${VISIBLE} AND ($1 = '' OR ${MATCHES_TERM} OR c."taxId" = $1)
        AND ($2::text IS NULL OR c.status = $2)`;
    const params = [likeTerm(query.q ?? ''), status ?? null];
    const [data, [{ total }]] = await Promise.all([
      this.db.query<AdminCompany[]>(
        `SELECT ${COLUMNS} ${filter}
         ORDER BY c.status = 'PENDING' DESC, c.capital DESC NULLS LAST, c.id
         LIMIT $3 OFFSET $4`,
        [...params, limit, (page - 1) * limit],
      ),
      this.db.query<[{ total: number }]>(
        `SELECT count(*)::int AS total ${filter}`,
        params,
      ),
    ]);
    return paginate(data, total, query);
  }

  edit(
    adminId: number,
    id: number,
    input: EditCompanyDto,
  ): Promise<AdminCompany> {
    return this.db.transaction(async (manager) => {
      // 與新增公司互斥，改名時才不會同時出現同名公司
      await lockPendingCompanies(manager);
      const company = await findVisible(manager, id);
      const changes = COMPANY_EDITABLE_FIELDS.flatMap((field) => {
        if (input[field] === undefined) return [];
        const value = toValue(field, input[field]);
        return value === company[field] ? [] : [{ field, value }];
      });
      if (changes.length === 0) return company;

      const name = changes.find(({ field }) => field === 'name');
      if (name) await assertCanRename(manager, company, name.value!);

      const fields = changes.map(({ field }) => field);
      await manager.update(Company, id, {
        ...Object.fromEntries(
          changes.map(({ field, value }) => [field, value]),
        ),
        editedFields: [...new Set([...company.editedFields, ...fields])],
      });
      const note = changes
        .map(
          ({ field, value }) =>
            `${FIELD_LABEL[field]}：${company[field] ?? '（空白）'} → ${value ?? '（空白）'}`,
        )
        .join('；');
      await manager.insert(ModerationLog, {
        companyId: id,
        moderatorId: adminId,
        action: 'EDIT_COMPANY',
        note: [...note].slice(0, 500).join(''),
      });
      return findVisible(manager, id);
    });
  }

  activate(adminId: number, id: number): Promise<AdminCompany> {
    return this.db.transaction(async (manager) => {
      const company = await findVisible(manager, id);
      if (company.status !== 'PENDING') {
        throw new ConflictException('這家公司已經公開，請重新整理');
      }
      await manager.update(Company, id, { status: 'ACTIVE' });
      await manager.insert(ModerationLog, {
        companyId: id,
        moderatorId: adminId,
        action: 'ACTIVATE_COMPANY',
      });
      return findVisible(manager, id);
    });
  }

  /** 把網友新增的重複公司併入已公開的那一家，投稿與回報一起移過去 */
  merge(adminId: number, id: number, targetId: number): Promise<AdminCompany> {
    return this.db.transaction(async (manager) => {
      await lockPendingCompanies(manager);
      // 與審核相同，先鎖內容再鎖公司，避免互相等待
      for (const table of [
        'submissions',
        'progress_reports',
        'workplace_reports',
      ]) {
        await manager.query(
          `SELECT 1 FROM ${table} WHERE "companyId" = $1 ORDER BY id FOR UPDATE`,
          [id],
        );
      }
      const source = await findVisible(manager, id);
      const target = await findVisible(manager, targetId);
      if (source.status !== 'PENDING') {
        throw new ConflictException('只能合併待審的公司，請重新整理');
      }
      if (target.status !== 'ACTIVE') {
        throw new ConflictException('只能併入已公開的公司');
      }
      const [duplicate] = await manager.query<unknown[]>(
        `SELECT 1 FROM workplace_reports a
         JOIN workplace_reports b ON b."userId" = a."userId" AND b."companyId" = $2
         WHERE a."companyId" = $1 LIMIT 1`,
        [id, targetId],
      );
      if (duplicate) {
        throw new ConflictException(
          '有會員對這兩家都回報過工作體驗，合併會少一筆，所以不能合併',
        );
      }

      await manager.query(
        `UPDATE submissions SET "companyId" = $2 WHERE "companyId" = $1`,
        [id, targetId],
      );
      // 版本加一：審核員手上的舊畫面還是原本的公司，不能直接計入
      for (const table of ['progress_reports', 'workplace_reports']) {
        await manager.query(
          `UPDATE ${table} SET "companyId" = $2, version = version + 1
           WHERE "companyId" = $1`,
          [id, targetId],
        );
      }
      await manager.delete(Company, id);
      await manager.insert(ModerationLog, {
        companyId: targetId,
        moderatorId: adminId,
        action: 'MERGE_COMPANY',
        note: `併入網友新增的「${source.name}」`,
      });
      return findVisible(manager, targetId);
    });
  }
}

/** 鎖住公司；看不到的待審公司當成不存在 */
async function findVisible(
  manager: EntityManager,
  id: number,
): Promise<AdminCompany> {
  const [company] = await manager.query<AdminCompany[]>(
    `SELECT ${COLUMNS} FROM companies c WHERE c.id = $1 AND ${VISIBLE} FOR UPDATE OF c`,
    [id],
  );
  if (!company) throw new NotFoundException('找不到這家公司');
  return company;
}

function toValue(field: CompanyEditableField, input: string): string | null {
  if (!input) return null;
  if (field !== 'websiteUrl') return input;
  const url = parseWebsite(input);
  if (!url || url.length > 300) {
    throw new BadRequestException(['請輸入有效的網址']);
  }
  return url;
}

async function assertCanRename(
  manager: EntityManager,
  { id, taxId }: AdminCompany,
  name: string,
): Promise<void> {
  if (taxId) {
    throw new ConflictException('有統一編號的公司以登記名稱為準，不能改名');
  }
  const [same] = await manager.query<unknown[]>(
    `SELECT 1 FROM companies
     WHERE id <> $1 AND lower(replace(name, '臺', '台')) = lower(replace($2, '臺', '台'))
     LIMIT 1`,
    [id, name],
  );
  if (same) throw new ConflictException('已經有同名的公司，請改用合併');
}
