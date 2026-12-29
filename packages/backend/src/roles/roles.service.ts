import type { RoleDetail, RoleItem } from '@careerpilot/shared';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EditorialService } from '../editorial/editorial.service';
import { MEDIAN_MIN_CONTRIBUTORS, StatsService } from '../stats/stats.service';
import { JobRole } from './job-role.entity';
import { OccupationWage } from './occupation-wage.entity';

const ROLE_ITEMS = `
  SELECT j.slug, j.name, j.category, j.aliases,
    coalesce(s."interviewCount", 0) AS "interviewCount",
    CASE WHEN s."salaryContributors" >= ${MEDIAN_MIN_CONTRIBUTORS}
      THEN s."salaryContributors" END AS "salaryContributors",
    CASE WHEN w.year IS NULL THEN NULL ELSE json_build_object(
      'year', w.year, 'min', w.min, 'max', w.max
    ) END AS "officialMonthlyRange",
    EXISTS (
      SELECT 1 FROM editorial_items
      WHERE kind = 'ROLE_PREP' AND "itemKey" = j.slug AND status = 'PUBLISHED'
    ) AS "hasPrep"
  FROM job_roles j
  LEFT JOIN (
    SELECT s."roleId",
      count(i.id)::int AS "interviewCount",
      (count(DISTINCT s."userId") FILTER (WHERE r."visibleFrom" <= now()))::int AS "salaryContributors"
    FROM submissions s
    LEFT JOIN interview_reports i ON i."submissionId" = s.id
    LEFT JOIN salary_reports r ON r."submissionId" = s.id
    WHERE s.status = 'PUBLISHED'
    GROUP BY s."roleId"
  ) s ON s."roleId" = j.id
  LEFT JOIN LATERAL (
    SELECT year, min("monthlyRegular") AS min, max("monthlyRegular") AS max
    FROM occupation_wages
    WHERE occupation = j."occupationName"
    GROUP BY year ORDER BY year DESC LIMIT 1
  ) w ON true`;

/** 各行業平均全年薪資依受僱人數加權；算法見 docs/SPEC.md「薪資推估」 */
function estimateRole({
  year,
  industries,
}: NonNullable<RoleDetail['official']>): RoleDetail['salaryEstimate'] {
  let employees = 0;
  let total = 0;
  for (const row of industries) {
    if (!row.employees || row.annual === null) continue;
    employees += row.employees;
    total += row.employees * row.annual;
  }
  if (employees === 0) return null;
  // 全年薪資是資料年度的前一年
  return { year: year - 1, annual: Math.round(total / employees / 1e4) * 1e4 };
}

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(JobRole) private readonly roles: Repository<JobRole>,
    @InjectRepository(OccupationWage)
    private readonly wages: Repository<OccupationWage>,
    private readonly stats: StatsService,
    private readonly editorial: EditorialService,
  ) {}

  list(): Promise<RoleItem[]> {
    return this.roles.query<RoleItem[]>(`${ROLE_ITEMS} ORDER BY j.id`);
  }

  async detail(slug: string): Promise<RoleDetail> {
    // slug 只含英數與連字號，先擋掉 PostgreSQL 無法接受的字元
    const role = /^[a-z0-9-]+$/.test(slug)
      ? await this.roles.findOneBy({ slug })
      : null;
    if (!role) throw new NotFoundException('找不到這個職稱');

    const [[item], salaryStats, official, editorial] = await Promise.all([
      this.roles.query<[RoleItem]>(`${ROLE_ITEMS} WHERE j.id = $1`, [role.id]),
      this.stats.salaryStatsForRole(role.id),
      this.official(role.occupationName),
      this.editorial.forRole(slug),
    ]);
    return {
      ...item,
      salaryStats,
      salaryEstimate:
        salaryStats.medianTotalAnnual === null && official
          ? estimateRole(official)
          : null,
      official,
      ...editorial,
    };
  }

  private async official(
    occupation: string | null,
  ): Promise<RoleDetail['official']> {
    if (!occupation) return null;
    const rows = await this.wages.find({
      where: { occupation },
      order: { year: 'DESC', monthlyRegular: 'DESC' },
    });
    if (rows.length === 0) return null;
    const { year } = rows[0];
    return {
      occupation,
      year,
      industries: rows
        .filter((row) => row.year === year)
        .map(({ industry, employees, monthlyRegular, annual }) => ({
          industry,
          employees,
          monthlyRegular,
          annual,
        })),
    };
  }
}
