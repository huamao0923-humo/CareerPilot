import type {
  CompanyDetail,
  CompanySalaryList,
  Overview,
  SalaryListItem,
  SalaryStats,
} from '@careerpilot/shared';
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { openAccessUntil } from '../common/open-access';
import { OTHER_ROLE_SLUG } from '../roles/job-roles.data';
import { totalAnnualBand, yearsBand } from './bands';

/** 顯示中位數所需的不同作者數 */
export const MEDIAN_MIN_CONTRIBUTORS = 3;
const QUARTILE_MIN_CONTRIBUTORS = 5;

function roundTo(value: number | null, unit: number): number | null {
  return value === null ? null : Math.round(value / unit) * unit;
}

/** 網友投稿的統計：只算 PUBLISHED，樣本數以不同作者計算。 */
@Injectable()
export class StatsService {
  constructor(private readonly db: DataSource) {}

  salaryStatsForCompany(companyId: number): Promise<SalaryStats> {
    return this.salaryStats('companyId', companyId);
  }

  salaryStatsForRole(roleId: number): Promise<SalaryStats> {
    return this.salaryStats('roleId', roleId);
  }

  private async salaryStats(
    scope: 'companyId' | 'roleId',
    id: number,
  ): Promise<SalaryStats> {
    // 每位作者只取年度最新的一筆，避免一人多投左右中位數。
    // 人數為奇數時，中位數就是某個人的原始薪資，所以一律取約數；
    // 不到 5 人時更容易對應到個人，取得更粗。
    const [row] = await this.db.query<
      [Omit<SalaryStats, 'required'> & { contributors: number }]
    >(
      `WITH latest AS (
         SELECT DISTINCT ON (s."userId")
                r."totalAnnual", r."guaranteedAnnual", r."baseMonthly"
         FROM submissions s
         JOIN salary_reports r ON r."submissionId" = s.id
         WHERE s."${scope}" = $1 AND s.status = 'PUBLISHED' AND r."visibleFrom" <= now()
         ORDER BY s."userId", r.year DESC, s."publishedAt" DESC, s.id DESC
       )
       SELECT count(*)::int AS contributors,
         percentile_cont(0.5) WITHIN GROUP (ORDER BY "totalAnnual") AS "medianTotalAnnual",
         percentile_cont(0.25) WITHIN GROUP (ORDER BY "totalAnnual") AS "p25TotalAnnual",
         percentile_cont(0.75) WITHIN GROUP (ORDER BY "totalAnnual") AS "p75TotalAnnual",
         percentile_cont(0.5) WITHIN GROUP (ORDER BY "guaranteedAnnual") AS "medianGuaranteedAnnual",
         percentile_cont(0.5) WITHIN GROUP (ORDER BY "baseMonthly") AS "medianBaseMonthly"
       FROM latest`,
      [id],
    );
    const showMedian = row.contributors >= MEDIAN_MIN_CONTRIBUTORS;
    const showQuartiles = row.contributors >= QUARTILE_MIN_CONTRIBUTORS;
    const annual = (value: number | null) =>
      roundTo(value, showQuartiles ? 10_000 : 100_000);
    const monthly = (value: number | null) =>
      roundTo(value, showQuartiles ? 1_000 : 5_000);
    return {
      contributors: showMedian ? row.contributors : null,
      required: MEDIAN_MIN_CONTRIBUTORS,
      medianTotalAnnual: showMedian ? annual(row.medianTotalAnnual) : null,
      p25TotalAnnual: showQuartiles ? annual(row.p25TotalAnnual) : null,
      p75TotalAnnual: showQuartiles ? annual(row.p75TotalAnnual) : null,
      medianGuaranteedAnnual: showMedian
        ? annual(row.medianGuaranteedAnnual)
        : null,
      medianBaseMonthly: showMedian ? monthly(row.medianBaseMonthly) : null,
    };
  }

  /** 公司需為 ACTIVE；由呼叫端確認。未達門檻時不透露目前幾人。 */
  async companySalaries(companyId: number): Promise<CompanySalaryList> {
    // publicId 為亂數，用來排序才不會透露公開的先後，也無法與面試心得對照。
    // 同時含面試的投稿不在薪資這邊顯示爭議標註：兩邊同時出現標註就能看出是同一人。
    const rows = await this.db.query<
      Array<
        Pick<
          SalaryListItem,
          'publicId' | 'kind' | 'role' | 'overtime' | 'year' | 'disputed'
        > & { authorId: number; totalAnnual: number; yearsExperience: number }
      >
    >(
      `SELECT r."publicId", r.kind, r.overtime, r.year,
         r."totalAnnual", r."yearsExperience", s."userId" AS "authorId",
         json_build_object('slug', j.slug, 'name', j.name) AS role,
         s.disputed AND i.id IS NULL AS disputed
       FROM submissions s
       JOIN salary_reports r ON r."submissionId" = s.id
       JOIN job_roles j ON j.id = s."roleId"
       LEFT JOIN interview_reports i ON i."submissionId" = s.id
       WHERE s."companyId" = $1 AND s.status = 'PUBLISHED' AND r."visibleFrom" <= now()
       ORDER BY r.year DESC, r."publicId"`,
      [companyId],
    );
    const contributors = new Set(rows.map(({ authorId }) => authorId)).size;
    const required = MEDIAN_MIN_CONTRIBUTORS;
    if (contributors < required)
      return { contributors: null, required, data: [] };
    return {
      contributors,
      required,
      data: rows.map((row) => ({
        publicId: row.publicId,
        kind: row.kind,
        role: row.role,
        totalAnnualBand: totalAnnualBand(row.totalAnnual),
        yearsBand: yearsBand(row.yearsExperience),
        overtime: row.overtime,
        year: row.year,
        disputed: row.disputed,
      })),
    };
  }

  async interviewStats(
    companyId: number,
  ): Promise<CompanyDetail['interviewStats']> {
    // WAITING 還沒有結果，不列入錄取率；DECLINED 是拿到 offer 後婉拒，算錄取
    const [row] = await this.db.query<
      [
        {
          total: number;
          authors: number;
          decidedAuthors: number;
          offerRate: number | null;
          averageDifficulty: number | null;
        },
      ]
    >(
      `SELECT count(*)::int AS total,
         count(DISTINCT s."userId")::int AS authors,
         (count(DISTINCT s."userId") FILTER (WHERE r.result <> 'WAITING'))::int AS "decidedAuthors",
         round(100.0 * count(*) FILTER (WHERE r.result IN ('OFFER', 'DECLINED'))
           / nullif(count(*) FILTER (WHERE r.result <> 'WAITING'), 0))::int AS "offerRate",
         round(avg(r.difficulty), 1)::float8 AS "averageDifficulty"
       FROM submissions s
       JOIN interview_reports r ON r."submissionId" = s.id
       WHERE s."companyId" = $1 AND s.status = 'PUBLISHED'`,
      [companyId],
    );
    return {
      total: row.total,
      offerRate:
        row.decidedAuthors >= MEDIAN_MIN_CONTRIBUTORS ? row.offerRate : null,
      averageDifficulty:
        row.authors >= MEDIAN_MIN_CONTRIBUTORS ? row.averageDifficulty : null,
    };
  }

  async overview(): Promise<Overview> {
    const [row] = await this.db.query<
      [
        Omit<Overview, 'openAccessUntil' | 'salaryContributors'> & {
          salaryContributors: number;
        },
      ]
    >(
      `WITH latest AS (SELECT max(year) AS year FROM official_salaries)
       SELECT
         (SELECT count(*)::int FROM companies WHERE status = 'ACTIVE') AS companies,
         (SELECT count(*)::int FROM official_salaries o JOIN latest USING (year)
           WHERE o."medianAnnual" IS NOT NULL) AS "companiesWithOfficialSalary",
         (SELECT year::int FROM latest) AS "officialSalaryYear",
         (SELECT count(*)::int FROM job_roles WHERE slug <> '${OTHER_ROLE_SLUG}') AS roles,
         (SELECT count(*)::int FROM submissions s
           JOIN interview_reports r ON r."submissionId" = s.id
           WHERE s.status = 'PUBLISHED') AS "publishedInterviews",
         (SELECT count(DISTINCT s."userId")::int FROM submissions s
           JOIN salary_reports r ON r."submissionId" = s.id
           WHERE s.status = 'PUBLISHED' AND r."visibleFrom" <= now()) AS "salaryContributors"`,
    );
    return {
      ...row,
      salaryContributors:
        row.salaryContributors >= MEDIAN_MIN_CONTRIBUTORS
          ? row.salaryContributors
          : null,
      openAccessUntil: openAccessUntil()?.toISOString() ?? null,
    };
  }
}
