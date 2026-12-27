import type { Metadata } from 'next';
import Link from 'next/link';
import { Building2 } from 'lucide-react';
import type {
  CompanyListItem,
  CompanySort,
  DepartmentCategoryItem,
  IndustryItem,
  Paginated,
} from '@careerpilot/shared';
import { Container } from '@/components/blocks/Container';
import { EmptyState } from '@/components/blocks/EmptyState';
import { FilterForm } from '@/components/blocks/FilterForm';
import { OfficialSourceNote } from '@/components/blocks/OfficialDataCard';
import { PageHeader } from '@/components/blocks/PageHeader';
import { Pagination } from '@/components/blocks/Pagination';
import { CompanySearchBox } from '@/components/company/CompanySearchBox';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { getForVisitor, getPublic } from '@/lib/backend';
import { formatWan } from '@/lib/format';
import { companyHref } from '@/lib/halls';
import { buildHref, choiceParam, pageParam, textParam, type SearchParams } from '@/lib/search-params';
import { LISTED_SALARY_SOURCES } from '@/lib/sources';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: '公司搜尋',
  description: '查上市櫃公司的非主管薪資中位數，以及網友匿名分享的面試心得與薪資統計。',
};

/** median 是預設值，網址不帶 sort */
const SORTS: Record<Exclude<CompanySort, 'median'>, string> = {
  interviews: '面試心得由多到少',
  capital: '資本額由大到小',
};

export default async function CompanyListPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const [industries, departments] = await Promise.all([
    getPublic<IndustryItem[]>('/companies/industries'),
    // 部門下架後要立即消失，所以不用共用快取
    getForVisitor<DepartmentCategoryItem[]>('/companies/department-categories'),
  ]);
  if (!industries) throw new Error('讀不到 /companies/industries');
  if (!departments) throw new Error('讀不到 /companies/department-categories');

  const q = textParam(params.q).slice(0, 50);
  const filters = {
    q,
    industry: choiceParam(params.industry, industries.map(({ name }) => name)),
    dept: choiceParam(params.dept, departments.map(({ code }) => code)),
    sort: choiceParam(params.sort, Object.keys(SORTS) as Array<keyof typeof SORTS>),
  };
  const page = pageParam(params.page);
  const companies = await getForVisitor<Paginated<CompanyListItem>>(
    buildHref('/companies', { ...filters, page }),
  );
  if (!companies) throw new Error('讀不到 /companies');

  const { data, meta } = companies;
  const filtered = Boolean(q || filters.industry || filters.dept);
  const isLanding = !filtered && !filters.sort && page === 1;
  const years = [...new Set(data.flatMap(({ official }) => official?.year ?? []))];

  return (
    <>
      <PageHeader
        scene="company"
        label={isLanding ? '公司搜尋' : undefined}
        title={isLanding ? '雷人公司，無所遁形' : '公司搜尋'}
        description={isLanding
          ? '投履歷前，先查薪資行情，看看面試過的人怎麼說。'
          : '收錄上市櫃、公開發行與規模較大的公司，以及網友投稿過的其他公司。'}
      >
        <CompanySearchBox key={q} defaultQuery={q} />
      </PageHeader>
      <Container className="py-8">
        <FilterForm
          action="/companies"
          values={filters}
          submitLabel="套用"
          className={cn(
            'grid gap-4 sm:items-end',
            departments.length > 0
              ? 'sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]'
              : 'sm:grid-cols-[1fr_1fr_auto]',
          )}
        >
          <input type="hidden" name="q" defaultValue={q} />
          <div className="space-y-2">
            <Label htmlFor="industry">產業</Label>
            <Select id="industry" name="industry" defaultValue={filters.industry ?? ''}>
              <option value="">全部產業</option>
              {industries.map(({ name, companies }) => (
                <option key={name} value={name}>
                  {name}（{companies}）
                </option>
              ))}
            </Select>
          </div>
          {departments.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="dept">部門類別</Label>
              <Select id="dept" name="dept" defaultValue={filters.dept ?? ''}>
                <option value="">全部類別</option>
                {departments.map(({ code, name, companies }) => (
                  <option key={code} value={code}>
                    {name}（{companies}）
                  </option>
                ))}
              </Select>
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="sort">排序</Label>
            <Select id="sort" name="sort" defaultValue={filters.sort ?? ''}>
              <option value="">非主管薪資中位數由高到低</option>
              {Object.entries(SORTS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </div>
        </FilterForm>

        <div className="mt-8 mb-4 flex items-baseline justify-between gap-4">
          <h2 className="min-w-0 font-semibold break-words tabular-nums">
            <span role="status">
              {q ? `「${q}」` : filtered ? '符合條件的公司' : '全部公司'} {meta.total.toLocaleString('zh-TW')} 家
            </span>
          </h2>
          {filtered && (
            <Link href="/companies" className="shrink-0 text-sm font-semibold text-primary underline-offset-4 hover:underline">
              清除條件
            </Link>
          )}
        </div>

        {data.length > 0 ? (
          <>
            <ul className="company-list divide-y rounded-[var(--radius-lg)] border bg-card">
              {data.map((company) => (
                <CompanyRow key={company.id} company={company} showYear={years.length > 1} />
              ))}
            </ul>
            {years.length > 0 && (
              <div className="mt-3 space-y-1">
                <p className="text-xs text-muted-foreground">
                  全公司非主管全時員工的年薪，不分部門與職務。
                </p>
                {years.map((year) => (
                  <OfficialSourceNote key={year} year={year} sources={LISTED_SALARY_SOURCES} />
                ))}
              </div>
            )}
            <Pagination meta={meta} pathname="/companies" params={filters} />
          </>
        ) : meta.total > 0 ? (
          <EmptyState
            title={`沒有第 ${page} 頁`}
            action={
              <Button asChild variant="outline">
                <Link href={buildHref('/companies', filters)}>回到第一頁</Link>
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={<Building2 />}
            title={filtered ? '找不到符合的公司' : '目前沒有公司資料'}
            description="這裡收錄上市櫃、公開發行與規模較大的公司，以及有公開投稿的公司。可以改用股票代號或公司登記名稱再找一次；如果真的沒有，投稿時可以直接新增。"
            action={
              <Button asChild variant="outline">
                <Link href="/share">投稿並新增公司</Link>
              </Button>
            }
          />
        )}
      </Container>
    </>
  );
}

function CompanyRow({ company, showYear }: { company: CompanyListItem; showYear: boolean }) {
  const { id, name, shortName, stockCode, industry, official, interviewCount, matchedDepartment } = company;
  return (
    <li className="company-row relative flex flex-col gap-3 p-5 hover:bg-muted sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h3 className="font-semibold break-words">
          <Link
            href={companyHref(id)}
            className="outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
          >
            {shortName ?? name}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          {[stockCode, industry, interviewCount > 0 && `${interviewCount} 篇面試心得`]
            .filter(Boolean)
            .join(' · ') || '網友新增的公司'}
        </p>
        {matchedDepartment && <p className="mt-1 text-sm break-words">部門：{matchedDepartment}</p>}
      </div>
      <p className="shrink-0 text-sm text-muted-foreground sm:text-right">
        {official ? `${showYear ? `${official.year} 年` : ''}年薪中位數` : '沒有政府公開薪資'}
        {official && (
          <span className="block text-lg font-bold text-foreground tabular-nums">
            {official.medianAnnual === null ? '無資料' : formatWan(official.medianAnnual)}
          </span>
        )}
      </p>
    </li>
  );
}
