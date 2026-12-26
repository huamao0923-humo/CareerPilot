import type { JobItem, JobMap, Paginated } from '@careerpilot/shared';
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { likeTerm } from '../common/like';
import { paginate } from '../common/query.dto';
import type { JobListQuery, JobMapQuery } from './jobs.dto';
import { PERSONAL_EMPLOYER, STALE_DAYS } from './parse-job';

const TODAY = `(now() AT TIME ZONE 'Asia/Taipei')::date`;
/** 每天匯入一次；匯入停擺時，過期或太久沒更新的職缺也不列出 */
const OPEN = `("closesOn" IS NULL OR "closesOn" >= ${TODAY})
  AND "updatedOn" >= ${TODAY} - ${STALE_DAYS}`;

/** 參數依序為縣市、關鍵字；關鍵字先經過 likeTerm */
const MATCHES = `${OPEN}
  AND ($1::text IS NULL OR city = $1)
  AND ($2 = ''
    OR replace(title, '臺', '台') ILIKE '%' || $2 || '%'
    OR replace(employer, '臺', '台') ILIKE '%' || $2 || '%')`;

@Injectable()
export class JobsService {
  constructor(private readonly db: DataSource) {}

  async list(query: JobListQuery): Promise<Paginated<JobItem>> {
    const where = `WHERE ${MATCHES}
      AND ($3::text IS NULL OR district = $3)
      AND ($4::text IS NULL OR "categoryCode" = $4)`;
    const params = [
      query.city ?? null,
      likeTerm(query.q ?? ''),
      query.district ?? null,
      query.category ?? null,
    ];
    const [data, [{ total }]] = await Promise.all([
      this.db.query<JobItem[]>(
        `SELECT id, title, employer, "partTime", category, city, district,
           "salaryType", "salaryMin", "salaryMax", experience, education, url,
           "updatedOn"::text AS "updatedOn", "closesOn"::text AS "closesOn"
         FROM job_openings ${where}
         ORDER BY employer = '${PERSONAL_EMPLOYER}', "updatedOn" DESC, id DESC
         LIMIT $5 OFFSET $6`,
        [...params, query.limit, (query.page - 1) * query.limit],
      ),
      this.db.query<[{ total: number }]>(
        `SELECT count(*)::int AS total FROM job_openings ${where}`,
        params,
      ),
    ]);
    return paginate(data, total, query);
  }

  async map({ city, category, q }: JobMapQuery): Promise<JobMap> {
    const area = city ? 'district' : 'city';
    const params = [city ?? null, likeTerm(q ?? '')];
    const [areas, categories, [{ importedAt }]] = await Promise.all([
      this.db.query<Array<{ name: string | null; jobs: number }>>(
        `SELECT ${area} AS name, count(*)::int AS jobs FROM job_openings
         WHERE ${MATCHES} AND ($3::text IS NULL OR "categoryCode" = $3)
         GROUP BY 1 ORDER BY 2 DESC, 1`,
        [...params, category ?? null],
      ),
      this.db.query<JobMap['categories']>(
        `SELECT "categoryCode" AS code, min(category) AS name,
           (count(*) FILTER (WHERE ${MATCHES}))::int AS jobs
         FROM job_openings GROUP BY 1 ORDER BY 1`,
        params,
      ),
      this.db.query<[{ importedAt: Date | null }]>(
        `SELECT max("importedAt") AS "importedAt" FROM job_openings`,
      ),
    ]);
    return {
      importedAt: importedAt?.toISOString() ?? null,
      total: areas.reduce((sum, { jobs }) => sum + jobs, 0),
      unspecified: areas.find(({ name }) => name === null)?.jobs ?? 0,
      areas: areas.flatMap(({ name, jobs }) => (name ? [{ name, jobs }] : [])),
      categories,
    };
  }
}
