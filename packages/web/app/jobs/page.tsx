import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, BriefcaseBusiness, ChartColumn, ExternalLink, MapPin } from 'lucide-react';
import type { JobItem, JobMap, Paginated } from '@careerpilot/shared';
import { Container } from '@/components/blocks/Container';
import { EmptyState } from '@/components/blocks/EmptyState';
import { FilterForm } from '@/components/blocks/FilterForm';
import { PageHeader } from '@/components/blocks/PageHeader';
import { Pagination } from '@/components/blocks/Pagination';
import { MapCredit } from '@/components/map/MapCredit';
import { TaiwanMap } from '@/components/map/TaiwanMap';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { getForVisitor, getPublic } from '@/lib/backend';
import { formatDate } from '@/lib/format';
import { formatJobSalary } from '@/lib/jobs';
import { CITY_NAMES, COUNTY_MAP, TOWN_MAPS } from '@/lib/maps';
import { buildHref, choiceParam, pageParam, textParam, type SearchParams } from '@/lib/search-params';
import { OFFICIAL_SOURCES, OPEN_DATA_LICENSE } from '@/lib/sources';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: '職缺地圖：各縣市與鄉鎮市區的公開職缺',
  description: '在地圖上看各縣市、各鄉鎮市區有多少職缺，資料來自勞動部台灣就業通，每筆都連到原始頁面。',
};

/** 來源沒有寫這兩個市的職缺在哪一區 */
const CITIES_WITHOUT_DISTRICTS = ['新竹市', '嘉義市'];
const PAGE_SIZE = 20;
const linkClass = 'font-semibold text-primary underline-offset-4 hover:underline';
const sourceLinkClass = 'underline underline-offset-2 hover:text-foreground';
const formatCount = (jobs: number) => `${jobs.toLocaleString('zh-TW')} 筆`;

export default async function JobsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const city = choiceParam(params.city, CITY_NAMES);
  const shape = city ? TOWN_MAPS[city] : COUNTY_MAP;
  // 值含縣市，換縣市後舊的地區自然失效（好幾個縣市都有「東區」）
  const hasDistricts = !!city && !CITIES_WITHOUT_DISTRICTS.includes(city);
  const districtParam = hasDistricts ? choiceParam(params.district, shape.areas.map(({ name }) => city + name)) : undefined;
  const district = city && districtParam?.slice(city.length);
  const q = textParam(params.q);
  const code = textParam(params.category);
  const category = /^(0[1-9]|1\d|2[0-2])$/.test(code) ? code : undefined;

  const page = pageParam(params.page);

  // 關鍵字、地區與頁數的組合太多，不放進共用快取
  const getMap = q ? getForVisitor : getPublic;
  const getList = q || district || page > 1 ? getForVisitor : getPublic;
  const [map, list] = await Promise.all([
    getMap<JobMap>(buildHref('/jobs/map', { city, category, q })),
    getList<Paginated<JobItem>>(
      buildHref('/jobs', { city, district, category, q, page, limit: PAGE_SIZE })
    ),
  ]);
  if (!map || !list) throw new Error('讀不到職缺資料');

  const { data, meta } = list;
  const place = [city, district].filter(Boolean).join('') || '全台';
  const hasFilter = !!(city || category || q);
  const areaHref = (name: string) =>
    buildHref('/jobs', city ? { city, district: city + name, category, q } : { city: name, category, q });

  let emptyText: { title: string; description: string; action?: React.ReactNode } = {
    title: '找不到符合條件的職缺',
    description: '換個地區、職類或關鍵字試試。',
  };
  if (!map.importedAt) {
    emptyText = { title: '職缺資料尚未匯入', description: '這不代表沒有職缺，請稍後再來。' };
  } else if (meta.total > 0) {
    emptyText = { title: '這一頁沒有職缺', description: '頁數超出範圍，請回到第一頁。' };
  } else if (district && map.unspecified > 0) {
    emptyText = {
      title: `沒有標示到${district}的職缺`,
      description: `${city}另有 ${formatCount(map.unspecified)}職缺沒有寫鄉鎮市區，可能也包含這一區。`,
      action: (
        <Link href={buildHref('/jobs', { city, category, q })} scroll={false} className={linkClass}>
          看{city}全部職缺
        </Link>
      ),
    };
  }

  return (
    <>
      <PageHeader
        scene="jobs"
        label="台灣就業通"
        title="職缺地圖"
        description="勞動部台灣就業通的公開職缺，依縣市與鄉鎮市區統計。不含 104、1111 等民間人力銀行的職缺。"
      />

      <Container className="py-8 md:py-12">
        <FilterForm
          action="/jobs"
          values={{ q, city, district: districtParam, category }}
          submitLabel="查詢"
          className={cn(
            'grid grid-cols-2 items-end gap-4 [&>button]:col-span-2 lg:[&>button]:col-span-1',
            hasDistricts ? 'lg:grid-cols-[2fr_1fr_1fr_1fr_auto]' : 'lg:grid-cols-[2fr_1fr_1fr_auto]'
          )}
        >
          <div className="col-span-2 space-y-2 lg:col-span-1">
            <Label htmlFor="q">職稱或公司</Label>
            <Input id="q" name="q" type="search" maxLength={50} defaultValue={q} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="city">縣市</Label>
            <Select id="city" name="city" defaultValue={city}>
              <option value="">全台</option>
              {CITY_NAMES.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </Select>
          </div>
          {hasDistricts && (
            <div className="space-y-2">
              <Label htmlFor="district">地區</Label>
              <Select id="district" name="district" defaultValue={districtParam}>
                <option value="">{city}全部</option>
                {shape.areas.map(({ name }) => (
                  <option key={name} value={city + name}>
                    {name}
                  </option>
                ))}
              </Select>
            </div>
          )}
          <div className={cn('space-y-2', hasDistricts && 'col-span-2 lg:col-span-1')}>
            <Label htmlFor="category">職類</Label>
            <Select id="category" name="category" defaultValue={category}>
              <option value="">全部職類</option>
              {map.categories.map(({ code: value, name, jobs }) => (
                <option key={value} value={value}>
                  {name}（{jobs.toLocaleString('zh-TW')}）
                </option>
              ))}
            </Select>
          </div>
        </FilterForm>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start">
          <section aria-label="地圖" className="rounded-[var(--radius-lg)] border bg-card p-4 sm:p-6 lg:sticky lg:top-24">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <h2 className="text-lg font-extrabold">{city ?? '全台'}職缺分布</h2>
              {city && (
                <Link href={buildHref('/jobs', { category, q })} scroll={false} className={`inline-flex items-center gap-1 text-sm ${linkClass}`}>
                  <ArrowLeft aria-hidden className="size-4" /> 回到全台
                </Link>
              )}
            </div>
            {city && !hasDistricts ? (
              <p className="text-sm leading-relaxed text-muted-foreground">
                台灣就業通沒有寫{city}的職缺在哪一區，所以這裡沒有分區地圖，請直接看列表。
              </p>
            ) : (
              <>
                <TaiwanMap
                  shape={shape}
                  label={`${city ?? '全台'}職缺數地圖`}
                  values={Object.fromEntries(map.areas.map(({ name, jobs }) => [name, jobs]))}
                  format={formatCount}
                  legend="職缺數"
                  emptyLabel={map.unspecified > 0 ? '沒有標示到這一區的職缺' : '沒有職缺'}
                  hrefFor={areaHref}
                  selected={district}
                  className={city ? undefined : 'mx-auto max-w-md'}
                />
                {map.unspecified > 0 && (
                  <p className="mt-3 text-xs text-muted-foreground">
                    另有 {formatCount(map.unspecified)}只寫到{city}，沒有寫鄉鎮市區，不在地圖上。
                  </p>
                )}
                <details className="mt-3 text-sm">
                  <summary className="cursor-pointer text-muted-foreground hover:text-foreground">用清單看各區職缺數</summary>
                  <ul className="mt-3 grid grid-cols-2 gap-x-6 tabular-nums">
                    {map.areas.map(({ name, jobs }) => (
                      <li key={name} className="border-b">
                        <Link href={areaHref(name)} scroll={false} prefetch={false} className="flex justify-between gap-2 py-2 hover:text-primary">
                          <span className="font-semibold">{name}</span>
                          <span>{jobs.toLocaleString('zh-TW')}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </details>
              </>
            )}
          </section>

          <section aria-label="職缺列表">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h2 className="text-lg font-extrabold">
                <span role="status">
                  {place}共 {formatCount(meta.total)}職缺
                </span>
              </h2>
              {hasFilter && (
                <Link href="/jobs" scroll={false} className={`text-sm ${linkClass}`}>
                  清除條件
                </Link>
              )}
            </div>
            {city && (
              <p className="mt-2 text-sm">
                <Link href={buildHref('/salary/map', { city })} className={`inline-flex items-center gap-1.5 ${linkClass}`}>
                  <ChartColumn aria-hidden className="size-4" /> 看{city}的薪資行情
                </Link>
              </p>
            )}

            {data.length > 0 ? (
              <ul className="mt-4 space-y-3">
                {data.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </ul>
            ) : (
              <EmptyState className="mt-4" icon={<BriefcaseBusiness />} {...emptyText} />
            )}
            <Pagination meta={meta} pathname="/jobs" params={{ q, city, district: districtParam, category }} />
          </section>
        </div>

        <div className="mt-8 space-y-1 text-xs leading-relaxed text-muted-foreground">
          <p>
            來源：
            <a href={OFFICIAL_SOURCES.TAIWANJOBS.href} target="_blank" rel="noreferrer" className={sourceLinkClass}>
              {OFFICIAL_SOURCES.TAIWANJOBS.name}
            </a>
            ，依
            <a href={OPEN_DATA_LICENSE.href} target="_blank" rel="noreferrer" className={sourceLinkClass}>
              {OPEN_DATA_LICENSE.name}
            </a>
            使用{map.importedAt && `，${formatDate(map.importedAt)} 更新`}。職缺可能已額滿，內容與應徵方式以原始頁面為準。
          </p>
          <MapCredit />
        </div>
      </Container>
    </>
  );
}

function JobCard({ job }: { job: JobItem }) {
  return (
    <li className="card-hover relative rounded-[var(--radius-md)] border bg-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 font-bold break-words">
          <a
            href={job.url}
            target="_blank"
            rel="noreferrer nofollow"
            className="underline-offset-4 after:absolute after:inset-0 hover:underline"
          >
            {job.title}
            <span className="sr-only">（在新分頁開啟台灣就業通）</span>
          </a>
        </h3>
        <ExternalLink aria-hidden className="mt-1 size-4 shrink-0 text-muted-foreground" />
      </div>
      <p className="mt-1 text-sm break-words text-muted-foreground">{job.employer}</p>
      <p className="mt-2 font-semibold tabular-nums text-heading">{formatJobSalary(job)}</p>
      <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
        <Badge variant="accent">
          <MapPin aria-hidden /> {job.city}
          {job.district}
        </Badge>
        {job.partTime && <Badge variant="secondary">兼職</Badge>}
        <Badge variant="secondary">{job.experience === '無' ? '不需經驗' : `經驗 ${job.experience}`}</Badge>
        <Badge variant="secondary">{job.education === '不拘' ? '學歷不拘' : `學歷 ${job.education}`}</Badge>
        <span className="ml-auto tabular-nums">
          {job.closesOn ? `${formatDate(job.closesOn)} 截止` : '額滿為止'}
        </span>
      </div>
    </li>
  );
}
