import type {
  AdminWorkplace,
  Paginated,
  ProgressReviewResult,
} from '@careerpilot/shared';
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { WORKPLACE_QUESTIONS } from '../common/enums';
import { paginate } from '../common/query.dto';
import { activateCompanies } from '../companies/pending-companies';
import { ModerationLog } from '../moderation/moderation-log.entity';
import type {
  AdminProgressQuery,
  ProgressReviewDto,
} from '../progress/progress.dto';

/** 審核員只看得到 Email 已驗證的回報 */
export const REVIEWABLE_WORKPLACE = `
  FROM workplace_reports w
  JOIN users u ON u.id = w."userId" AND u."emailVerifiedAt" IS NOT NULL
  JOIN companies c ON c.id = w."companyId"`;

const ANSWERS = WORKPLACE_QUESTIONS.map(
  (question) => `'${question}', w."${question}"`,
).join(', ');

@Injectable()
export class AdminWorkplaceService {
  constructor(private readonly db: DataSource) {}

  async list(query: AdminProgressQuery): Promise<Paginated<AdminWorkplace>> {
    const { status, page, limit } = query;
    const [data, [{ total }]] = await Promise.all([
      this.db.query<AdminWorkplace[]>(
        `SELECT w.id, w.version,
           json_build_object('id', c.id, 'name', c.name) AS company,
           c.status = 'PENDING' AS "isNewCompany",
           w.employment, json_build_object(${ANSWERS}) AS answers,
           (
             SELECT count(*)::int FROM workplace_reports o
             JOIN users ou ON ou.id = o."userId" AND ou."emailVerifiedAt" IS NOT NULL
             WHERE o."companyId" = w."companyId" AND o."createdAt" > now() - interval '30 days'
           ) AS "recentForCompany",
           json_build_object(
             'joinedMonth', to_char(u."createdAt" AT TIME ZONE 'Asia/Taipei', 'YYYY-MM'),
             'reports', (SELECT count(*) FROM workplace_reports o WHERE o."userId" = w."userId")
           ) AS author
         ${REVIEWABLE_WORKPLACE} WHERE w."reviewStatus" = $1
         ORDER BY w.id ${status === 'PENDING' ? 'ASC' : 'DESC'}
         LIMIT $2 OFFSET $3`,
        [status, limit, (page - 1) * limit],
      ),
      this.db.query<[{ total: number }]>(
        `SELECT count(*)::int AS total ${REVIEWABLE_WORKPLACE} WHERE w."reviewStatus" = $1`,
        [status],
      ),
    ]);
    return paginate(data, total, query);
  }

  /** 每筆都要與審核員看到的 version 相同，否則略過 */
  act(
    moderatorId: number,
    { action, items }: ProgressReviewDto,
  ): Promise<ProgressReviewResult> {
    const status = action === 'INCLUDE' ? 'INCLUDED' : 'EXCLUDED';
    return this.db.transaction(async (manager) => {
      // 依 id 順序鎖住：作者正在修改時會等修改完成，看到的是新的 version
      const rows = await manager.query<
        Array<{ id: number; version: number; companyId: number }>
      >(
        `SELECT w.id, w.version, w."companyId" ${REVIEWABLE_WORKPLACE}
         WHERE w.id = ANY($1) AND w."reviewStatus" <> $2
         ORDER BY w.id FOR UPDATE OF w`,
        [items.map(({ id }) => id), status],
      );
      const seen = new Map(items.map(({ id, version }) => [id, version]));
      const matched = rows.filter(
        ({ id, version }) => seen.get(id) === version,
      );
      const ids = matched.map(({ id }) => id);
      // 不更新 updatedAt：那是作者自己清單的排序，也用來判斷哪一筆最新
      await manager.query(
        `UPDATE workplace_reports SET "reviewStatus" = $2 WHERE id = ANY($1)`,
        [ids, status],
      );
      if (action === 'INCLUDE') {
        await activateCompanies(
          manager,
          matched.map(({ companyId }) => companyId),
        );
      }
      await manager.insert(
        ModerationLog,
        ids.map((workplaceReportId) => ({
          workplaceReportId,
          moderatorId,
          action,
        })),
      );
      return { updated: ids.length, skipped: items.length - ids.length };
    });
  }
}
