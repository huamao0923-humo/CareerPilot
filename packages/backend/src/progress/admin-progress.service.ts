import type {
  AdminProgress,
  Paginated,
  ProgressReview,
  ProgressReviewResult,
} from '@careerpilot/shared';
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { ProgressReviewStatus } from '../common/enums';
import { paginate } from '../common/query.dto';
import { activateCompanies } from '../companies/pending-companies';
import { ModerationLog } from '../moderation/moderation-log.entity';
import type { AdminProgressQuery, ProgressReviewDto } from './progress.dto';

const NEXT_STATUS: Record<ProgressReview['action'], ProgressReviewStatus> = {
  INCLUDE: 'INCLUDED',
  EXCLUDE: 'EXCLUDED',
};

/** 審核員只看得到本人同意計入、且 Email 已驗證的回報 */
export const REVIEWABLE_PROGRESS = `
  FROM progress_reports p
  JOIN users u ON u.id = p."userId" AND u."emailVerifiedAt" IS NOT NULL
  JOIN companies c ON c.id = p."companyId"
  JOIN job_roles j ON j.id = p."roleId"
  WHERE p."shareInStats"`;

@Injectable()
export class AdminProgressService {
  constructor(private readonly db: DataSource) {}

  async list(query: AdminProgressQuery): Promise<Paginated<AdminProgress>> {
    const { status, page, limit } = query;
    const [data, [{ total }]] = await Promise.all([
      this.db.query<AdminProgress[]>(
        `SELECT p.id, p.version,
           json_build_object('id', c.id, 'name', c.name) AS company,
           c.status = 'PENDING' AS "isNewCompany",
           json_build_object('slug', j.slug, 'name', j.name) AS role,
           p.stage, p.outcome, p.month, p."waitBand", p."salaryTiming",
           json_build_object(
             'joinedMonth', to_char(u."createdAt" AT TIME ZONE 'Asia/Taipei', 'YYYY-MM'),
             'reports', (
               SELECT count(*) FROM progress_reports o
               WHERE o."userId" = p."userId" AND o."shareInStats"
             ),
             'reportsForCompany', (
               SELECT count(*) FROM progress_reports o
               WHERE o."userId" = p."userId" AND o."shareInStats" AND o."companyId" = p."companyId"
             )
           ) AS author
         ${REVIEWABLE_PROGRESS} AND p."reviewStatus" = $1
         ORDER BY p.id ${status === 'PENDING' ? 'ASC' : 'DESC'}
         LIMIT $2 OFFSET $3`,
        [status, limit, (page - 1) * limit],
      ),
      this.db.query<[{ total: number }]>(
        `SELECT count(*)::int AS total ${REVIEWABLE_PROGRESS} AND p."reviewStatus" = $1`,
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
    const status = NEXT_STATUS[action];
    return this.db.transaction(async (manager) => {
      // 依 id 順序鎖住：作者正在修改時會等修改完成，看到的是新的 version
      const rows = await manager.query<
        Array<{ id: number; version: number; companyId: number }>
      >(
        `SELECT p.id, p.version, p."companyId" ${REVIEWABLE_PROGRESS}
           AND p.id = ANY($1) AND p."reviewStatus" <> $2
         ORDER BY p.id FOR UPDATE OF p`,
        [items.map(({ id }) => id), status],
      );
      const seen = new Map(items.map(({ id, version }) => [id, version]));
      const matched = rows.filter(
        ({ id, version }) => seen.get(id) === version,
      );
      const ids = matched.map(({ id }) => id);
      // 不更新 updatedAt：那是作者自己清單的排序
      await manager.query(
        `UPDATE progress_reports SET "reviewStatus" = $2 WHERE id = ANY($1)`,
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
        ids.map((progressReportId) => ({
          progressReportId,
          moderatorId,
          action,
        })),
      );
      return { updated: ids.length, skipped: items.length - ids.length };
    });
  }
}
