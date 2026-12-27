import Link from 'next/link';
import { cache, Suspense } from 'react';
import { connection } from 'next/server';
import {
  ArrowRight,
  BriefcaseBusiness,
  Calculator,
  ChartNoAxesCombined,
  ClipboardList,
  Database,
  Landmark,
  LockKeyholeOpen,
  MapPinned,
  MessagesSquare,
  PenLine,
  Scale,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import type { CompanyListItem, Overview, Paginated } from '@careerpilot/shared';
import { Container } from '@/components/blocks/Container';
import { OfficialSourceNote } from '@/components/blocks/OfficialDataCard';
import { OrbitShield } from '@/components/brand/OrbitShield';
import { NorthStar, Pathway } from '@/components/brand/Pathway';
import { HomeSearch } from '@/components/company/HomeSearch';
import { MapCredit } from '@/components/map/MapCredit';
import { TaiwanMap } from '@/components/map/TaiwanMap';
import { Button } from '@/components/ui/button';
import { getPublic } from '@/lib/backend';
import { companyHref, HALLS } from '@/lib/halls';
import { formatDate, formatWan } from '@/lib/format';
import { COUNTY_MAP } from '@/lib/maps';
import { openAccessUntil } from '@/lib/open-access';
import { buildHref } from '@/lib/search-params';
import { TAGLINE } from '@/lib/site';
import { LISTED_SALARY_SOURCES } from '@/lib/sources';
import { LATEST_WAGES, NATIONAL, WAGE_YEAR } from '@/lib/wages';

const tools = [
  { ...HALLS.interview, code: 'Interview', Icon: MessagesSquare, text: '面試流程、考題與心得' },
  { ...HALLS.salary, code: 'Salary', Icon: ChartNoAxesCombined, text: '公司與職務薪資行情' },
  { name: 'Offer 比較', href: '/salary/offer', code: 'Offer', Icon: Scale, text: '比較底薪、獎金與總年薪' },
];

const MAP_LINKS = [
  { href: '/salary/map', title: '薪資地圖', body: '各縣市、各年齡層的年薪中位數，還有歷年變化。', Icon: MapPinned },
  { href: '/salary/map#rank', title: '我的年薪落在哪裡', body: '輸入年薪，看看在全國的位置。金額不會上傳。', Icon: Calculator },
  { href: '/jobs', title: '職缺地圖', body: '點縣市看鄉鎮市區，找離你最近的公開職缺。', Icon: BriefcaseBusiness },
];

const CITY_MEDIANS = Object.fromEntries(
  Object.entries(LATEST_WAGES).flatMap(([name, wages]) => (name === NATIONAL ? [] : [[name, wages.all]]))
);

const notes = [
  {
    title: '政府公開資料',
    Icon: Landmark,
    text: '公司薪資來自證交所、櫃買中心與公開資訊觀測站，職務薪資與職缺取自勞動部，各縣市薪資由主計總處公布。',
  },
  {
    title: '匿名分享，人工審核',
    Icon: ShieldCheck,
    text: '投稿通過審核才會公開。同一家公司或職務至少有 3 人投稿，才會顯示網友薪資統計；人數不夠時，有合適的政府資料就先放推估值。',
  },
];

export default function HomePage() {
  return (
    <>
      <section className="pilot-hero" aria-labelledby="home-title">
        <div aria-hidden className="hero-art">
          <div className="skyline" />
        </div>
        <Container className="hero-content">
          <OrbitShield />
          <div className="home-copy">
            <p className="compass-label">
              <NorthStar />
              台灣公司面試與薪資查詢
            </p>
            <h1 id="home-title">
              {TAGLINE[0]}<span>{TAGLINE[1]}</span>
            </h1>
            <p className="hero-intro">面試怎麼問、薪水怎麼開？把親身經驗寫下來，讓大家少踩雷。</p>
          </div>
          <HomeSearch />
          <div className="progress-entry">
            <Link href="/progress/new">
              <ClipboardList aria-hidden size={17} /> 回報我的進度 <ArrowRight aria-hidden size={15} />
            </Link>
            <p>記下投了哪家、等了幾天。紀錄預設僅自己可見，經你同意才匿名計入統計。</p>
          </div>
        </Container>
      </section>
      <Container as="nav" className="portal-grid" aria-label="職涯工具">
        {tools.map(({ name, href, code, Icon, text }, index) => (
          <Link className="portal-card" href={href} key={code}>
            <span className="portal-icon" aria-hidden>
              <Icon strokeWidth={1.65} />
            </span>
            <span className="portal-copy">
              <span aria-hidden className="portal-code">
                0{index + 1}　/　{code}
              </span>
              <strong>{name}</strong>
              <span className="portal-hint">{text}</span>
            </span>
            <ArrowRight aria-hidden className="portal-arrow" />
          </Link>
        ))}
      </Container>
      <Container className="home-body">
        <Suspense fallback={<div aria-busy className="min-h-64" />}>
          <SalarySnapshot />
        </Suspense>
        <section data-hall="salary" className="mt-6 md:mt-9" aria-labelledby="map-title">
          <div className="grid gap-8 rounded-[22px] border bg-linear-to-br from-white via-white to-accent/60 p-5 shadow-sm sm:p-8 lg:grid-cols-2 lg:items-center lg:gap-12">
            <div>
              <p aria-hidden className="compass-label">
                <NorthStar /> TAIWAN MAP
              </p>
              <h2 id="map-title" className="mt-2 text-2xl font-extrabold tracking-tight md:text-3xl">
                在哪裡工作，薪水差多少？
              </h2>
              <p className="mt-3 leading-relaxed text-muted-foreground">
                全國本國籍全時員工的年薪中位數是 {formatWan(LATEST_WAGES[NATIONAL].all)}。點地圖看你的縣市。
              </p>
              <ul className="mt-6 divide-y border-y">
                {MAP_LINKS.map(({ href, title, body, Icon }) => (
                  <li key={href}>
                    <Link href={href} className="group flex items-center gap-4 py-4">
                      <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-[var(--radius)] bg-accent text-accent-foreground">
                        <Icon className="size-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold text-heading group-hover:underline">{title}</span>
                        <span className="mt-0.5 block text-sm leading-relaxed text-muted-foreground">{body}</span>
                      </span>
                      <ArrowRight aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <TaiwanMap
                shape={COUNTY_MAP}
                label="各縣市年薪中位數地圖"
                values={CITY_MEDIANS}
                format={formatWan}
                legend={`年薪中位數，主計總處 ${WAGE_YEAR} 年`}
                emptyLabel="沒有公布"
                hrefFor={(city) => buildHref('/salary/map', { city })}
                className="mx-auto max-w-sm"
              />
              <div className="mx-auto mt-4 max-w-sm space-y-3">
                <details className="text-sm">
                  <summary className="cursor-pointer text-muted-foreground hover:text-foreground">用清單看各縣市年薪中位數</summary>
                  <ul className="mt-3 grid grid-cols-2 gap-x-6 tabular-nums">
                    {Object.entries(CITY_MEDIANS)
                      .sort(([, a], [, b]) => b - a)
                      .map(([city, median]) => (
                        <li key={city} className="border-b">
                          <Link
                            href={buildHref('/salary/map', { city })}
                            prefetch={false}
                            className="flex justify-between gap-2 py-2 hover:text-primary"
                          >
                            <span className="font-semibold">{city}</span>
                            <span>{formatWan(median)}</span>
                          </Link>
                        </li>
                      ))}
                  </ul>
                </details>
                <MapCredit />
              </div>
            </div>
          </div>
        </section>
        <section className="source-section">
          <h2 className="compass-title">
            <NorthStar />
            資料來源與使用方式
          </h2>
          <dl>
            {notes.map(({ title, text, Icon }) => (
              <div key={title}>
                <dt>
                  <Icon aria-hidden size={21} />
                  {title}
                </dt>
                <dd>{text}</dd>
              </div>
            ))}
            <Suspense fallback={null}>
              <AccessNote />
            </Suspense>
          </dl>
        </section>
      </Container>
    </>
  );
}

const getOverview = cache(async () => {
  await connection();
  return getPublic<Overview>('/stats/overview').catch(() => null);
});

async function AccessNote() {
  const until = openAccessUntil(await getOverview());
  return (
    <div>
      <dt>
        <LockKeyholeOpen aria-hidden size={21} />
        {until ? '免費開放' : '免費查詢薪資'}
      </dt>
      <dd>
        {until
          ? `面試心得全文、薪資統計與地圖都免費看，不用登入，開放到 ${formatDate(until)}。`
          : '薪資統計與地圖不用登入就能查。投稿通過審核後，可增加 14 天的面試心得全文閱讀期限。'}
      </dd>
    </div>
  );
}

async function SalarySnapshot() {
  const [overview, list] = await Promise.all([
    getOverview(),
    getPublic<Paginated<CompanyListItem>>('/companies?sort=median&limit=5').catch(() => null),
  ]);
  const year = overview?.officialSalaryYear;
  const rows =
    list?.data.flatMap((company) => {
      const pay = company.official;
      return year && pay?.year === year && pay.medianAnnual ? [{ company, salary: pay.medianAnnual }] : [];
    }) ?? [];
  const highest = Math.max(1, ...rows.map(({ salary }) => salary));
  return (
    <div className="snapshot">
      <section className="pay-panel">
        <div className="pay-title">
          <h2>
            <TrendingUp aria-hidden />
            公司薪資排行
          </h2>
          <Link href="/salary">
            完整排行 <ArrowRight aria-hidden size={16} />
          </Link>
        </div>
        {year && overview && (
          <p className="pay-year">
            <Database aria-hidden size={15} />
            {year} 年非主管全時員工年薪中位數
            <span>共 {overview.companiesWithOfficialSalary.toLocaleString('zh-TW')} 家公司</span>
          </p>
        )}
        {rows.length && year ? (
          <>
            <ol>
              {rows.map(({ company, salary }, i) => (
                <li key={company.id}>
                  <Link href={companyHref(company.id, 'salary')}>
                    <span className="rank">{i + 1}</span>
                    <span>
                      {company.shortName ?? company.name}
                      <small>{company.stockCode}</small>
                    </span>
                    <span className="meter" aria-hidden>
                      <span style={{ width: `${(100 * salary) / highest}%` }} />
                    </span>
                    <strong>{formatWan(salary)}</strong>
                  </Link>
                </li>
              ))}
            </ol>
            <OfficialSourceNote year={year} sources={LISTED_SALARY_SOURCES} />
          </>
        ) : (
          <p className="my-6 text-sm text-muted-foreground" role="status">
            目前無法顯示薪資排行，可前往薪資館查詢。
          </p>
        )}
      </section>
      <section id="share-experience" className="contribution on-dark">
        <Pathway />
        <p className="compass-label">
          <NorthStar />
          匿名分享
        </p>
        <h2>
          前人踩雷，
          <br />
          後人繞道
        </h2>
        <p>
          {openAccessUntil(overview)
            ? '匿名分享面試流程或薪資，讓下一個面試的人知道該問什麼、怎麼談。'
            : '分享面試流程或薪資，審核通過後可閱讀全部面試心得 14 天。'}
        </p>
        {overview && (
          <p className="mb-5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-white">
            {overview.publishedInterviews > 0 ? (
              <span>{overview.publishedInterviews.toLocaleString('zh-TW')} 篇公開面試心得</span>
            ) : (
              <span>還沒有公開的面試心得，歡迎寫下第一篇。</span>
            )}
            {overview.salaryContributors !== null && (
              <span>{overview.salaryContributors.toLocaleString('zh-TW')} 位網友分享過薪資</span>
            )}
          </p>
        )}
        <Button asChild>
          <Link href="/share">
            <PenLine />
            分享我的經驗
          </Link>
        </Button>
      </section>
    </div>
  );
}
