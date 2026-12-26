import type {
  CompanyProgress,
  ProgressPhase,
  ProgressStats,
  RoleRef,
} from '@careerpilot/shared';
import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { MAILBOX } from '../common/mailbox';
import { OTHER_ROLE_SLUG } from '../roles/job-roles.data';
import {
  DETAIL_MIN_PEOPLE,
  detailedParts,
  leavesFew,
  type OutcomeTally,
  type PartTally,
  type TimingTally,
  toProgressStats,
  toSalaryTiming,
  WAIT_MIN_PEOPLE,
} from './to-progress-stats';

const PHASES: ProgressPhase[] = ['APPLICATION', 'INTERVIEW'];

/** 計入統計的四項條件都要符合，而且已有結果 */
const COUNTED = `
  FROM progress_reports p
  JOIN users u ON u.id = p."userId" AND u."emailVerifiedAt" IS NOT NULL
  JOIN companies c ON c.id = p."companyId" AND c.status = 'ACTIVE'
  WHERE p."shareInStats" AND p."reviewStatus" = 'INCLUDED'
    AND p.outcome NOT IN ('WAITING', 'WITHDRAWN')`;

/** 每人只取最近一筆 */
const LATEST_FIRST = `p.month DESC, p.id DESC`;

@Injectable()
export class ProgressStatsService {
  constructor(private readonly db: DataSource) {}

  async forCompany(companyId: number): Promise<CompanyProgress> {
    const [company] = await this.db.query<Array<{ industry: string | null }>>(
      `SELECT industry FROM companies WHERE id = $1 AND status = 'ACTIVE'`,
      [companyId],
    );
    if (!company) throw new NotFoundException('找不到這家公司');
    const { industry } = company;

    const [companyTallies, roles, industryTallies, timings] = await Promise.all(
      [
        this.tally('c.id = $1', companyId, 'p."roleId"'),
        this.forRoles(companyId),
        industry === null ? [] : this.forIndustry(industry),
        this.timings(companyId),
      ],
    );
    const byPhase = (tallies: OutcomeTally[], minPeople: number) =>
      PHASES.flatMap(
        (phase): ProgressStats[] | ProgressStats =>
          toProgressStats(tallies, phase, minPeople) ?? [],
      );
    return {
      company: byPhase(companyTallies, WAIT_MIN_PEOPLE),
      roles: leavesFew(
        companyTallies,
        roles.map(({ id }) => id),
        'INTERVIEW',
      )
        ? []
        : roles.map(({ role, stats }) => ({ role, stats })),
      industry:
        industry === null
          ? null
          : {
              name: industry,
              stats: byPhase(industryTallies, DETAIL_MIN_PEOPLE),
            },
      salaryTiming: toSalaryTiming(timings),
    };
  }

  /** 只算面試後；「其他職務」混合各種工作，不當成一個職務。順序固定，不透露人數多寡 */
  private async forRoles(
    companyId: number,
  ): Promise<Array<CompanyProgress['roles'][number] & { id: number }>> {
    const tallies = await this.tally('c.id = $1', companyId, 'p."roleId"', {
      eachPart: true,
    });
    const roles = await this.db.query<Array<RoleRef & { id: number }>>(
      `SELECT id, slug, name FROM job_roles
       WHERE id = ANY($1) AND slug <> $2 ORDER BY id`,
      [tallies.map(({ part }) => part), OTHER_ROLE_SLUG],
    );
    return roles.flatMap(({ id, slug, name }) => {
      const stats = toProgressStats(
        tallies.filter(({ part }) => part === id),
        'INTERVIEW',
        DETAIL_MIN_PEOPLE,
      );
      return stats ? { id, role: { slug, name }, stats } : [];
    });
  }

  /** 去掉「減去有比例的公司後只剩 1 到 4 人」的階段。以整個產業計算，各公司頁看到的都一樣 */
  private async forIndustry(industry: string): Promise<PartTally[]> {
    const [tallies, companies] = await Promise.all([
      this.tally('c.industry = $1', industry, 'c.id'),
      this.tally('c.industry = $1', industry, 'c.id', { eachPart: true }),
    ]);
    const shown = PHASES.filter(
      (phase) => !leavesFew(tallies, detailedParts(companies, phase), phase),
    );
    return tallies.filter(({ phase }) => shown.includes(phase));
  }

  /**
   * 兩個階段的等待時間性質不同，分開取每人最近一筆；eachPart 時改為每個 part 各取一筆。
   * NO_REPLY 沒有級距，視為 OVER_30。
   */
  private tally(
    scope: string,
    param: number | string,
    part: string,
    { eachPart = false } = {},
  ): Promise<PartTally[]> {
    const person = `${eachPart ? 'part, ' : ''}phase, person`;
    return this.db.query<PartTally[]>(
      `SELECT part, phase, outcome, "waitBand", count(*)::int AS people
       FROM (
         SELECT DISTINCT ON (${person})
           ${part} AS part, ${MAILBOX} AS person,
           CASE p.stage WHEN 'APPLIED' THEN 'APPLICATION' ELSE 'INTERVIEW' END AS phase,
           p.outcome, coalesce(p."waitBand", 'OVER_30') AS "waitBand"
         ${COUNTED} AND ${scope}
         ORDER BY ${person}, ${LATEST_FIRST}
       ) latest
       GROUP BY part, phase, outcome, "waitBand"`,
      [param],
    );
  }

  /** NOT_YET 不算回答 */
  private timings(companyId: number): Promise<TimingTally[]> {
    return this.db.query<TimingTally[]>(
      `SELECT timing, count(*)::int AS people
       FROM (
         SELECT DISTINCT ON (person) ${MAILBOX} AS person, p."salaryTiming" AS timing
         ${COUNTED} AND c.id = $1 AND p."salaryTiming" <> 'NOT_YET'
         ORDER BY person, ${LATEST_FIRST}
       ) latest
       GROUP BY timing`,
      [companyId],
    );
  }
}
