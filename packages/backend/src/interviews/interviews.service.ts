import type {
  InterviewDetail,
  InterviewListItem,
  Paginated,
} from '@careerpilot/shared';
import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { openAccessUntil } from '../common/open-access';
import { likeTerm } from '../common/like';
import { MAILBOX } from '../common/mailbox';
import { paginate } from '../common/query.dto';
import { isStaff } from '../users/is-staff';
import type { User } from '../users/user.entity';
import type { InterviewListQuery } from './interviews.dto';

/**
 * 一家公司公開的面試心得滿幾位作者，才顯示職稱、城市與月份。
 * 只算 Email 已驗證的信箱，否則隨手註冊兩個帳號就能讓別人的內容變精確。
 */
const PRECISE_MIN_AUTHORS = 3;

/** 未滿人數時只到半年。month 為 YYYY-MM 的 SQL 運算式 */
const period = (month: string) => `
  CASE WHEN a.precise THEN ${month}
    ELSE left(${month}, 4) || CASE WHEN right(${month}, 2) <= '06' THEN '-H1' ELSE '-H2' END
  END`;
const PUBLISHED_PERIOD = period(
  `to_char(s."publishedAt" AT TIME ZONE 'Asia/Taipei', 'YYYY-MM')`,
);

/** 前 60 字在資料庫截斷，列表不會把全文載入應用程式 */
const LIST_COLUMNS = `
  r."publicId",
  json_build_object('id', c.id, 'name', c.name) AS company,
  json_build_object('slug', j.slug, 'name', j.name) AS role,
  CASE WHEN a.precise THEN s."jobTitle" END AS "jobTitle",
  CASE WHEN a.precise THEN s.city END AS city,
  ${period('r."interviewMonth"')} AS "interviewPeriod",
  r.result, r.difficulty,
  left(r.process, 60) AS preview,
  cardinality(r.questions) AS "questionCount",
  s.disputed,
  ${PUBLISHED_PERIOD} AS "publishedPeriod"`;

/** a：該公司是否滿 PRECISE_MIN_AUTHORS 位作者 */
const PUBLISHED = `
  FROM interview_reports r
  JOIN submissions s ON s.id = r."submissionId" AND s.status = 'PUBLISHED'
  JOIN companies c ON c.id = s."companyId"
  JOIN job_roles j ON j.id = s."roleId"
  JOIN (
    SELECT s."companyId",
      count(DISTINCT ${MAILBOX}) FILTER (WHERE u."emailVerifiedAt" IS NOT NULL)
        >= ${PRECISE_MIN_AUTHORS} AS precise
    FROM submissions s
    JOIN interview_reports r ON r."submissionId" = s.id
    JOIN users u ON u.id = s."userId"
    WHERE s.status = 'PUBLISHED'
    GROUP BY s."companyId"
  ) a ON a."companyId" = s."companyId"`;

type DetailRow = InterviewListItem & {
  authorId: number;
  rounds: number | null;
  process: string;
  questions: string[];
  advice: string | null;
};

@Injectable()
export class InterviewsService {
  constructor(private readonly db: DataSource) {}

  async list(query: InterviewListQuery): Promise<Paginated<InterviewListItem>> {
    // 只搜尋看得到的欄位；若連全文或隱藏的職稱一起搜尋，就能用關鍵字試出內容
    const filter = `
      WHERE ($1 = ''
          OR replace(c.name, '臺', '台') ILIKE '%' || $1 || '%'
          OR replace(c."shortName", '臺', '台') ILIKE '%' || $1 || '%'
          OR c."stockCode" ILIKE $1 || '%'
          OR replace(j.name, '臺', '台') ILIKE '%' || $1 || '%'
          OR (a.precise AND replace(s."jobTitle", '臺', '台') ILIKE '%' || $1 || '%'))
        AND ($2::int IS NULL OR s."companyId" = $2)
        AND ($3::text IS NULL OR j.slug = $3)
        AND ($4::text IS NULL OR r.result = $4)`;
    const params = [
      likeTerm(query.q ?? ''),
      query.companyId ?? null,
      query.role ?? null,
      query.result ?? null,
    ];
    const [data, [{ total }]] = await Promise.all([
      // 依畫面上的期間排序（H1 當作 6 月、H2 當作 12 月），同期間內依亂數 publicId，
      // 不透露公開的先後或實際月份
      this.db.query<InterviewListItem[]>(
        `SELECT ${LIST_COLUMNS} ${PUBLISHED} ${filter}
         ORDER BY replace(replace(${PUBLISHED_PERIOD}, 'H1', '06'), 'H2', '12') DESC, r."publicId"
         LIMIT $5 OFFSET $6`,
        [...params, query.limit, (query.page - 1) * query.limit],
      ),
      this.db.query<[{ total: number }]>(
        `SELECT count(*)::int AS total ${PUBLISHED} ${filter}`,
        params,
      ),
    ]);
    return paginate(data, total, query);
  }

  async detail(
    publicId: string,
    viewer: User | null,
  ): Promise<InterviewDetail> {
    const [row] = await this.db.query<DetailRow[]>(
      `SELECT ${LIST_COLUMNS},
         s."userId" AS "authorId", r.rounds, r.process, r.questions, r.advice
       ${PUBLISHED}
       WHERE r."publicId" = $1`,
      [publicId],
    );
    if (!row) throw new NotFoundException('找不到這篇面試心得');

    const locked = !canReadFull(viewer, row.authorId);
    return {
      publicId: row.publicId,
      company: row.company,
      role: row.role,
      jobTitle: row.jobTitle,
      city: row.city,
      interviewPeriod: row.interviewPeriod,
      result: row.result,
      difficulty: row.difficulty,
      preview: row.preview,
      questionCount: row.questionCount,
      disputed: row.disputed,
      publishedPeriod: row.publishedPeriod,
      locked,
      rounds: row.rounds,
      process: locked ? null : row.process,
      questions: locked ? null : row.questions,
      advice: locked ? null : row.advice,
    };
  }
}

function canReadFull(viewer: User | null, authorId: number): boolean {
  if (openAccessUntil()) return true;
  if (!viewer) return false;
  return (
    isStaff(viewer) ||
    viewer.id === authorId ||
    (viewer.accessUntil !== null && viewer.accessUntil > new Date())
  );
}
