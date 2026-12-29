import type { AdminLog, AdminLogTarget, Paginated } from '@careerpilot/shared';
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { paginate } from '../common/query.dto';
import type { AdminLogsQuery } from './admin.dto';

/**
 * 每種對象記在哪個欄位、畫面上怎麼稱呼。
 * 進度回報與工作體驗不寫公司：作者之後可能改成別家或取消同意，那時審核員就不該看到。
 */
const TARGETS: Record<AdminLogTarget, { column: string; label: string }> = {
  SUBMISSION: {
    column: 'submissionId',
    label: `(SELECT c.name || ' ' || s."jobTitle" FROM submissions s
      JOIN companies c ON c.id = s."companyId" WHERE s.id = l."submissionId")`,
  },
  EDITORIAL: {
    column: 'editorialItemId',
    label: `(SELECT coalesce(c.name, e."itemKey") FROM editorial_items e
      LEFT JOIN companies c ON c.id = e."companyId" WHERE e.id = l."editorialItemId")`,
  },
  QA: {
    column: 'qaPostId',
    label: `(SELECT left(q.body, 40) FROM qa_posts q WHERE q.id = l."qaPostId")`,
  },
  PROGRESS: { column: 'progressReportId', label: `''` },
  WORKPLACE: { column: 'workplaceReportId', label: `''` },
  COMPANY: {
    column: 'companyId',
    label: `(SELECT c.name FROM companies c WHERE c.id = l."companyId")`,
  },
  MEMBER: {
    column: 'memberId',
    label: `(SELECT u.nickname || ' ' || u.email FROM users u WHERE u.id = l."memberId")`,
  },
};

const TARGET_COLUMN = `CASE ${Object.entries(TARGETS)
  .map(
    ([type, { column, label }]) =>
      `WHEN l."${column}" IS NOT NULL THEN json_build_object('type', '${type}', 'id', l."${column}", 'label', ${label})`,
  )
  .join(' ')} END AS target`;

@Injectable()
export class AdminLogsService {
  constructor(private readonly db: DataSource) {}

  async list(query: AdminLogsQuery): Promise<Paginated<AdminLog>> {
    const filter = query.target
      ? `WHERE l."${TARGETS[query.target].column}" IS NOT NULL`
      : '';
    const [rows, [{ total }]] = await Promise.all([
      this.db.query<Array<AdminLog & { createdAt: Date }>>(
        `SELECT l.id, l."createdAt", m.nickname AS moderator, l.action, l.note, ${TARGET_COLUMN}
         FROM moderation_logs l LEFT JOIN users m ON m.id = l."moderatorId"
         ${filter} ORDER BY l.id DESC LIMIT $1 OFFSET $2`,
        [query.limit, (query.page - 1) * query.limit],
      ),
      this.db.query<[{ total: number }]>(
        `SELECT count(*)::int AS total FROM moderation_logs l ${filter}`,
      ),
    ]);
    return paginate(rows, total, query);
  }
}
