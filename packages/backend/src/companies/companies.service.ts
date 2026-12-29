import type {
  CompanyDetail,
  CompanyListItem,
  CompanySalaryList,
  CompanySearchItem,
  CompanySort,
  DepartmentCategoryItem,
  IndustryItem,
  Paginated,
  RegisteredCompanyItem,
  RoleRef,
} from '@careerpilot/shared';
import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { likeTerm } from '../common/like';
import { paginate } from '../common/query.dto';
import { DEPARTMENT_CATEGORIES } from '../editorial/department-categories.data';
import { EditorialService } from '../editorial/editorial.service';
import { registerKey } from '../registry/register-key';
import { StatsService } from '../stats/stats.service';
import type { CompanyListQuery } from './companies.dto';
import {
  companyRatio,
  estimateRange,
  hasRole,
  MIN_EMPLOYEES,
  OTHER_BUSINESS,
  wageIndustry,
} from './salary-estimate';

const LIST_COLUMNS = `
  c.id, c.name, c."shortName", c.industry, c."stockCode", c.market,
  CASE WHEN o.id IS NULL THEN NULL ELSE json_build_object(
    'year', o.year,
    'averageAnnual', o."averageAnnual",
    'medianAnnual', o."medianAnnual",
    'medianChangePct', o."medianChangePct",
    'source', o.source
  ) END AS official,
  coalesce(i.count, 0) AS "interviewCount"`;

/** o：該公司最新年度的官方薪資；i：已公開的面試心得數 */
const LIST_SOURCE = `
  FROM companies c
  LEFT JOIN LATERAL (
    SELECT * FROM official_salaries
    WHERE "companyId" = c.id ORDER BY year DESC LIMIT 1
  ) o ON true
  LEFT JOIN (
    SELECT s."companyId", count(*)::int AS count
    FROM submissions s
    JOIN interview_reports r ON r."submissionId" = s.id
    WHERE s.status = 'PUBLISHED'
    GROUP BY s."companyId"
  ) i ON i."companyId" = c.id`;

// 年度優先：已下市公司的舊資料不與最新年度混排
const MEDIAN_ORDER = `(o."medianAnnual" IS NULL), o.year DESC, o."medianAnnual" DESC`;
const ORDER_BY: Record<CompanySort, string> = {
  median: MEDIAN_ORDER,
  interviews: `coalesce(i.count, 0) DESC, ${MEDIAN_ORDER}`,
  capital: `c.capital DESC NULLS LAST`,
};

const IS_LISTED = `c.market IN ('TWSE', 'TPEX')`;

/** $1 為 likeTerm() 處理過的關鍵字 */
export const MATCHES_TERM = `(
  replace(c.name, '臺', '台') ILIKE '%' || $1 || '%'
  OR replace(c."shortName", '臺', '台') ILIKE '%' || $1 || '%'
  OR c."stockCode" ILIKE $1 || '%'
)`;

/** m：每家公司第一個名稱符合 $1 的已核可部門 */
const MATCHED_DEPARTMENT = `
  LEFT JOIN (
    SELECT DISTINCT ON (e."companyId") e."companyId", d.value->>'name' AS name
    FROM editorial_items e
    CROSS JOIN LATERAL jsonb_array_elements(e.payload->'departments') WITH ORDINALITY AS d(value, position)
    WHERE e.kind = 'DEPARTMENTS' AND e.status = 'PUBLISHED' AND $1 <> ''
      AND replace(d.value->>'name', '臺', '台') ILIKE '%' || $1 || '%'
    ORDER BY e."companyId", d.position
  ) m ON m."companyId" = c.id`;

/** 公司本身符合時不回傳部門。欄位可能為 null，所以用 IS TRUE */
const MATCHED_DEPARTMENT_COLUMN = `
  CASE WHEN ${MATCHES_TERM} IS TRUE THEN NULL ELSE m.name END AS "matchedDepartment"`;

@Injectable()
export class CompaniesService {
  constructor(
    private readonly db: DataSource,
    private readonly stats: StatsService,
    private readonly editorial: EditorialService,
  ) {}

  async list(query: CompanyListQuery): Promise<Paginated<CompanyListItem>> {
    const filter = `
      WHERE c.status = 'ACTIVE'
        AND ($1 = '' OR ${MATCHES_TERM} OR m.name IS NOT NULL)
        AND ($2 = '' OR c.industry = $2)
        AND ($3 = '' OR EXISTS (
          SELECT 1 FROM editorial_items e
          WHERE e."companyId" = c.id AND e.kind = 'DEPARTMENTS' AND e.status = 'PUBLISHED'
            AND e.payload->'departments' @> jsonb_build_array(
              jsonb_build_object('categories', jsonb_build_array($3::text))
            )
        ))
        AND (NOT $4::boolean OR ${IS_LISTED})`;
    const params = [
      likeTerm(query.q ?? ''),
      query.industry ?? '',
      query.dept ?? '',
      Boolean(query.listed),
    ];
    const [data, [{ total }]] = await Promise.all([
      this.db.query<CompanyListItem[]>(
        `SELECT ${LIST_COLUMNS}, ${MATCHED_DEPARTMENT_COLUMN}
         ${LIST_SOURCE} ${MATCHED_DEPARTMENT} ${filter}
         ORDER BY ${MATCHES_TERM} IS TRUE DESC, ${ORDER_BY[query.sort]}, c.id
         LIMIT $5 OFFSET $6`,
        [...params, query.limit, (query.page - 1) * query.limit],
      ),
      this.db.query<[{ total: number }]>(
        `SELECT count(*)::int AS total FROM companies c ${MATCHED_DEPARTMENT} ${filter}`,
        params,
      ),
    ]);
    return paginate(data, total, query);
  }

  search(q: string): Promise<CompanySearchItem[]> {
    if (!q) return Promise.resolve([]);
    return this.db.query<CompanySearchItem[]>(
      `SELECT c.id, c.name, c."shortName", c."stockCode", c.industry,
         ${MATCHED_DEPARTMENT_COLUMN}
       FROM companies c ${MATCHED_DEPARTMENT}
       WHERE c.status = 'ACTIVE' AND (${MATCHES_TERM} OR m.name IS NOT NULL)
       ORDER BY
         ${MATCHES_TERM} IS TRUE DESC,
         (c."stockCode" ILIKE $1 OR replace(c."shortName", '臺', '台') ILIKE $1) DESC NULLS LAST,
         (replace(c."shortName", '臺', '台') ILIKE $1 || '%') DESC NULLS LAST,
         c.capital DESC NULLS LAST, c.id
       LIMIT 10`,
      [likeTerm(q)],
    );
  }

  /** 站上還沒有的財政部登記公司，供新增公司時挑選；只比對名稱開頭 */
  register(q: string): Promise<RegisteredCompanyItem[]> {
    if (q.length < 2) return Promise.resolve([]);
    return this.db.query<RegisteredCompanyItem[]>(
      `SELECT r."taxId", r.name, r.industry
       FROM registered_companies r
       WHERE r."searchKey" LIKE $1 || '%'
         AND NOT EXISTS (
           SELECT 1 FROM companies c WHERE c."taxId" = r."taxId" AND c.status = 'ACTIVE'
         )
       ORDER BY r.capital DESC NULLS LAST, r."taxId"
       LIMIT 5`,
      [likeTerm(registerKey(q))],
    );
  }

  industries(listed: boolean): Promise<IndustryItem[]> {
    return this.db.query<IndustryItem[]>(
      `SELECT industry AS name, count(*)::int AS companies
       FROM companies c
       WHERE status = 'ACTIVE' AND industry IS NOT NULL
         AND (NOT $1::boolean OR ${IS_LISTED})
       GROUP BY industry
       ORDER BY companies DESC, name`,
      [listed],
    );
  }

  async departmentCategories(): Promise<DepartmentCategoryItem[]> {
    const rows = await this.db.query<
      Array<Pick<DepartmentCategoryItem, 'code' | 'companies'>>
    >(
      `SELECT category.code, count(DISTINCT c.id)::int AS companies
       FROM editorial_items e
       JOIN companies c ON c.id = e."companyId" AND c.status = 'ACTIVE'
       CROSS JOIN LATERAL jsonb_array_elements(e.payload->'departments') AS d(value)
       CROSS JOIN LATERAL jsonb_array_elements_text(d.value->'categories') AS category(code)
       WHERE e.kind = 'DEPARTMENTS' AND e.status = 'PUBLISHED'
       GROUP BY category.code`,
    );
    const counts = new Map(
      rows.map(({ code, companies }) => [code, companies]),
    );
    return DEPARTMENT_CATEGORIES.flatMap(({ code, name }) => {
      const companies = counts.get(code);
      return companies ? [{ code, name, companies }] : [];
    });
  }

  async detail(id: number): Promise<CompanyDetail> {
    const [company] = await this.db.query<
      Array<
        Omit<CompanyListItem, 'matchedDepartment'> &
          Pick<
            CompanyDetail,
            'taxId' | 'capital' | 'size' | 'address' | 'websiteUrl'
          >
      >
    >(
      `SELECT ${LIST_COLUMNS},
         c."taxId", c.capital::float8 AS capital, c.address, c."websiteUrl",
         CASE WHEN c."sizeBand" IS NULL THEN NULL ELSE json_build_object(
           'band', c."sizeBand", 'basis', c."sizeBasis", 'asOf', c."sizeAsOf"
         ) END AS size
       ${LIST_SOURCE}
       WHERE c.id = $1 AND c.status = 'ACTIVE'`,
      [id],
    );
    if (!company) throw new NotFoundException('找不到這家公司');

    const [industryOfficial, salaryStats, interviewStats, editorial] =
      await Promise.all([
        this.industryOfficial(company),
        this.stats.salaryStatsForCompany(id),
        this.stats.interviewStats(id),
        this.editorial.forCompany(id),
      ]);
    return {
      ...company,
      industryOfficial,
      salaryStats,
      salaryEstimate:
        salaryStats.medianTotalAnnual === null
          ? await this.salaryEstimate(company)
          : null,
      interviewStats,
      ...editorial,
    };
  }

  async salaries(id: number): Promise<CompanySalaryList> {
    const [company] = await this.db.query<unknown[]>(
      `SELECT 1 FROM companies WHERE id = $1 AND status = 'ACTIVE'`,
      [id],
    );
    if (!company) throw new NotFoundException('找不到這家公司');
    return this.stats.companySalaries(id);
  }

  private async salaryEstimate(
    company: Pick<CompanyDetail, 'industry' | 'stockCode' | 'official'>,
  ): Promise<CompanyDetail['salaryEstimate']> {
    const industry = wageIndustry(company);
    if (!industry) return null;
    const year = company.official?.year ?? null;
    const [wages, [peers]] = await Promise.all([
      this.db.query<Array<{ year: number; annual: number; roles: RoleRef[] }>>(
        `SELECT w.year, w.annual,
           json_agg(json_build_object('slug', j.slug, 'name', j.name) ORDER BY j.id) AS roles
         FROM occupation_wages w
         JOIN job_roles j ON j."occupationName" = w.occupation
         WHERE w.industry = $1 AND w.employees >= $2 AND w.annual IS NOT NULL
           AND w.year = (SELECT max(year) FROM occupation_wages)
         GROUP BY w.id
         ORDER BY w.employees DESC, w.id`,
        [industry.name, MIN_EMPLOYEES],
      ),
      this.db.query<[{ medianAnnual: number | null; companies: number }]>(
        `SELECT percentile_cont(0.5) WITHIN GROUP (ORDER BY o."medianAnnual") AS "medianAnnual",
           count(*)::int AS companies
         FROM official_salaries o
         JOIN companies c ON c.id = o."companyId"
         WHERE c.status = 'ACTIVE' AND c.industry = ANY($1) AND c."stockCode" <> ALL($2)
           AND o."medianAnnual" IS NOT NULL AND o.year = $3`,
        [industry.listed, OTHER_BUSINESS, year],
      ),
    ]);
    const ratio = companyRatio(company.official?.medianAnnual, peers);
    const rows = wages.flatMap(({ roles, annual }) => {
      const listed = roles.filter(({ slug }) =>
        hasRole(slug, company.industry),
      );
      if (listed.length === 0) return [];
      return [
        {
          roles: listed,
          industryAnnual: annual,
          range: estimateRange(annual, ratio),
        },
      ];
    });
    if (rows.length === 0) return null;
    return {
      industry: industry.name,
      // 全年薪資是資料年度的前一年
      wageYear: wages[0].year - 1,
      company:
        ratio === null || year === null
          ? null
          : { year, ratio: Math.round(ratio * 100) / 100 },
      rows,
    };
  }

  /** 與該公司同一年度比較；公司沒有官方薪資時用最新年度 */
  private async industryOfficial({
    industry,
    official,
  }: Pick<CompanyDetail, 'industry' | 'official'>): Promise<
    CompanyDetail['industryOfficial']
  > {
    if (!industry) return null;
    const [row] = await this.db.query<
      Array<NonNullable<CompanyDetail['industryOfficial']>>
    >(
      `SELECT o.year,
         round(percentile_cont(0.5) WITHIN GROUP (ORDER BY o."medianAnnual"))::int AS "medianAnnual",
         count(*)::int AS companies
       FROM official_salaries o
       JOIN companies c ON c.id = o."companyId"
       WHERE c.industry = $1 AND c.status = 'ACTIVE'
         AND o."medianAnnual" IS NOT NULL
         AND o.year = coalesce($2::int, (SELECT max(year) FROM official_salaries))
       GROUP BY o.year`,
      [industry, official?.year ?? null],
    );
    return row ?? null;
  }
}
