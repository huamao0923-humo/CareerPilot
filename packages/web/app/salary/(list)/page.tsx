import type { Metadata } from 'next';
import Link from 'next/link';
import { Building2, MapPinned, Scale } from 'lucide-react';
import type {
  CompanyListItem,
  CompanySort,
  IndustryItem,
  Overview,
  Paginated,
  RoleItem,
} from '@careerpilot/shared';
import { Container } from '@/components/blocks/Container';
import { EmptyState } from '@/components/blocks/EmptyState';
import { FilterForm } from '@/components/blocks/FilterForm';
import { OfficialSourceNote } from '@/components/blocks/OfficialDataCard';
import { PageHeader } from '@/components/blocks/PageHeader';
import { Pagination } from '@/components/blocks/Pagination';
import { SectionHeader } from '@/components/blocks/SectionHeader';
import { RoleSearchBox } from '@/components/role/RoleSearchBox';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { getForVisitor, getPublic } from '@/lib/backend';
import { formatChangePct, formatWan } from '@/lib/format';
import { companyHref } from '@/lib/halls';
import { withoutOther } from '@/lib/roles';
import { isListed, salarySource } from '@/lib/sources';
import { buildHref, choiceParam, pageParam, textParam, type SearchParams } from '@/lib/search-params';

export const metadata: Metadata = {
  title: '上市櫃公司薪資中位數查詢與排行',
  description: '依公司或產業查詢上市櫃公司非主管全時員工的薪資中位數，資料來自證交所與櫃買中心。',
};

const PAGE_SIZE = 20;
const SORT_LABEL = {
  median: '中位數高到低',
  capital: '資本額大到小',
} satisfies Partial<Record<CompanySort, string>>;
const SORTS = Object.keys(SORT_LABEL) as Array<keyof typeof SORT_LABEL>;

const linkClass = 'font-semibold text-primary underline-offset-4 hover:underline';

export default async function SalaryPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const industries = await getPublic<IndustryItem[]>('/companies/industries?listed=1');
  if (!industries) throw new Error('讀不到 /companies/industries');

  const q = textParam(params.q);
  const industry = choiceParam(params.industry, industries.map(({ name }) => name));
  const sort = choiceParam(params.sort, SORTS) ?? 'median';
  const [list, overview, roles] = await Promise.all([
    // 關鍵字的組合太多，不放進共用快取
    (q ? getForVisitor : getPublic)<Paginated<CompanyListItem>>(
      buildHref('/companies', { listed: 1, q, industry, sort, page: pageParam(params.page), limit: PAGE_SIZE }),
    ),
    getPublic<Overview>('/stats/overview'),
    getPublic<RoleItem[]>('/roles'),
  ]);
  if (!list || !overview || !roles) throw new Error('薪資頁讀不到必要資料');

  const { data, meta } = list;
  const { companiesWithOfficialSalary, officialSalaryYear } = overview;

  return (
    <>
      <PageHeader
        hall="salary"
        title="薪資行情"
        description="查上市櫃公司薪資中位數，或依職務查看勞動部調查與網友分享。"
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/salary/map">
                <MapPinned /> 薪資地圖
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/salary/offer">
                <Scale /> 比較 Offer
              </Link>
            </Button>
          </>
        }
      />

      <Container className="salary-directory space-y-7 py-8">
        <section aria-labelledby="roles-title">
          <h2 id="roles-title" className="section-heading">
            依職務查
          </h2>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
            <div className="w-full sm:max-w-md">
              <RoleSearchBox roles={roles} />
            </div>
            <Link href="/salary/roles" className={`text-sm ${linkClass}`}>
              看全部 {withoutOther(roles).length} 個職務
            </Link>
          </div>
        </section>

        <section>
          <SectionHeader title="依上市櫃公司查" />

          <div className="pay-note">
            <p className="font-semibold">公司年薪中位數涵蓋所有非主管全時員工</p>
            <p className="mt-1">
              工程、業務、產線與行政都計入統計。單一職務的行情請用上方的職務查詢。
            </p>
          </div>

          <FilterForm
            action="/salary"
            values={{ q, industry, sort }}
            submitLabel="查詢"
            className="grid grid-cols-2 items-end gap-4 lg:grid-cols-[2fr_1fr_1fr_auto] [&>button]:col-span-2 lg:[&>button]:col-span-1"
          >
            <div className="col-span-2 space-y-2 lg:col-span-1">
              <Label htmlFor="q">公司名稱或股票代號</Label>
              <Input id="q" name="q" type="search" maxLength={50} defaultValue={q} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="industry">產業</Label>
              <Select id="industry" name="industry" defaultValue={industry}>
                <option value="">全部產業</option>
                {industries.map(({ name, companies }) => (
                  <option key={name} value={name}>
                    {name}（{companies}）
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="sort">排序</Label>
              <Select id="sort" name="sort" defaultValue={sort}>
                {Object.entries(SORT_LABEL).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </div>
          </FilterForm>

          <div className="mb-3 mt-6 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <p role="status">
              共 {meta.total.toLocaleString('zh-TW')} 家公司
              {!q &&
                !industry &&
                officialSalaryYear &&
                `，其中 ${companiesWithOfficialSalary.toLocaleString('zh-TW')} 家有 ${officialSalaryYear} 年的中位數`}
            </p>
            {(q || industry) && (
              <Link href="/salary" className={linkClass}>
                清除條件
              </Link>
            )}
          </div>

          {data.length > 0 ? (
            <CompanyTable
              companies={data}
              // 關鍵字搜尋與資本額排序的順位不是薪資排名；舊年度的資料也不參與排名
              rankedYear={!q && sort === 'median' ? officialSalaryYear : null}
              rankOffset={(meta.page - 1) * meta.limit}
              caption={`${industry || '上市櫃公司'}非主管全時員工薪資，依${SORT_LABEL[sort]}排序`}
            />
          ) : (
            <EmptyState
              icon={<Building2 />}
              title={meta.total > 0 ? '這一頁沒有公司' : '找不到符合條件的公司'}
              description={
                meta.total > 0
                  ? '頁數超出範圍，請回到第一頁。'
                  : '換個名稱、股票代號或產業試試。這裡只列上市櫃公司，其他公司請用公司搜尋。'
              }
              action={
                <Link href="/salary" className={`text-sm ${linkClass}`}>
                  看全部公司
                </Link>
              }
            />
          )}
          <Pagination meta={meta} pathname="/salary" params={{ q, industry, sort }} />
        </section>
      </Container>
    </>
  );
}

interface CompanyTableProps {
  companies: CompanyListItem[];
  /** 只有這個年度的公司標示名次；null 表示不標 */
  rankedYear: number | null;
  rankOffset: number;
  caption: string;
}

function CompanyTable({ companies, rankedYear, rankOffset, caption }: CompanyTableProps) {
  const years = [...new Set(companies.flatMap(({ official }) => official?.year ?? []))];

  return (
    <>
      <table className="salary-table w-full text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b text-left text-xs text-muted-foreground [&>th]:py-3 [&>th]:font-semibold">
            {rankedYear && (
              <th scope="col" className="w-10 pr-2 sm:w-14">
                名次
              </th>
            )}
            <th scope="col">公司</th>
            <th scope="col" className="pl-3 text-right">
              中位數（年薪）
            </th>
            <th scope="col" className="hidden pl-3 text-right sm:table-cell">
              較前一年
            </th>
            <th scope="col" className="hidden pl-3 text-right md:table-cell">
              平均數（年薪）
            </th>
          </tr>
        </thead>
        <tbody>
          {companies.map((company, index) => {
            const { official } = company;
            const median = official?.medianAnnual ?? null;
            const change = official?.medianChangePct ?? null;
            return (
              <tr key={company.id} className="border-b align-top [&>*]:py-3.5">
                {rankedYear && (
                  <td className="pr-2 tabular-nums text-muted-foreground">
                    {median !== null && official?.year === rankedYear ? rankOffset + index + 1 : '—'}
                  </td>
                )}
                <th scope="row" className="text-left font-normal">
                  <Link href={companyHref(company.id, 'salary')} className="font-semibold underline-offset-4 hover:underline">
                    {company.shortName ?? company.name}
                  </Link>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    {[company.stockCode, company.industry].filter(Boolean).join('　')}
                  </span>
                  {company.matchedDepartment && (
                    <span className="mt-0.5 block text-xs">有相符的部門：{company.matchedDepartment}</span>
                  )}
                </th>
                <td className="whitespace-nowrap pl-3 text-right tabular-nums">
                  <span className={median === null ? 'text-muted-foreground' : 'text-base font-bold'}>
                    {median === null ? '無資料' : formatWan(median)}
                  </span>
                  {official && (
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {official.year} 年
                      {change !== null && <span className="sm:hidden">　{formatChangePct(change)}</span>}
                    </span>
                  )}
                </td>
                <td className="hidden whitespace-nowrap pl-3 text-right tabular-nums sm:table-cell">
                  {change === null ? '—' : formatChangePct(change)}
                </td>
                <td className="hidden whitespace-nowrap pl-3 text-right tabular-nums md:table-cell">
                  {official?.averageAnnual == null ? '—' : formatWan(official.averageAnnual)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="mt-3 space-y-1">
        {companies.some(({ matchedDepartment }) => matchedDepartment) && (
          <p className="text-xs text-muted-foreground">
            薪資是全公司的數字，不是該部門的薪資。部門名稱由編輯整理，不是官方薪資資料的一部分，可能已改組。
          </p>
        )}
        {years.map((year) => (
          <OfficialSourceNote
            key={year}
            year={year}
            sources={[
              ...new Set(
                companies.flatMap(({ official, market }) =>
                  official?.year === year && isListed(market) ? salarySource(official, market) : []
                )
              ),
            ]}
          />
        ))}
      </div>
    </>
  );
}
