import Link from 'next/link';
import { Suspense } from 'react';
import { connection } from 'next/server';
import {
  ArrowRight,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  ClipboardList,
  Database,
  MapPinned,
  MessagesSquare,
  PenLine,
  Scale,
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
import { QuickRank } from '@/components/salary/QuickRank';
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

const CITY_MEDIANS = Object.fromEntries(
  Object.entries(LATEST_WAGES).flatMap(([name, wages]) => (name === NATIONAL ? [] : [[name, wages.all]]))
);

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
              <p className="mt-3 text-muted-foreground">
                全國年薪中位數 <strong className="text-heading">{formatWan(LATEST_WAGES[NATIONAL].all)}</strong>，點地圖看你的縣市。
              </p>
              <div className="mt-6">
                <QuickRank />
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button asChild variant="outline">
                  <Link href="/salary/map">
                    <MapPinned /> 薪資地圖
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/jobs">
                    <BriefcaseBusiness /> 職缺地圖
                  </Link>
                </Button>
              </div>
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
              <div className="mx-auto mt-4 max-w-sm">
                <MapCredit />
              </div>
            </div>
          </div>
        </section>
      </Container>
    </>
  );
}

async function SalarySnapshot() {
  await connection();
  const [overview, list] = await Promise.all([
    getPublic<Overview>('/stats/overview').catch(() => null),
    getPublic<Paginated<CompanyListItem>>('/companies?sort=median&limit=5').catch(() => null),
  ]);
  const year = overview?.officialSalaryYear;
  const openUntil = openAccessUntil(overview);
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
          {openUntil
            ? `全站免費看到 ${formatDate(openUntil)}，不用登入。`
            : '投稿通過審核，可閱讀全部面試心得 14 天。'}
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
