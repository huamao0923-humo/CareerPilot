import Link from 'next/link';
import { Suspense } from 'react';
import { connection } from 'next/server';
import { ArrowRight, ClipboardList, Database, TrendingUp } from 'lucide-react';
import type { CompanyListItem, JobMap, Overview, Paginated } from '@careerpilot/shared';
import { Container } from '@/components/blocks/Container';
import { OfficialSourceNote } from '@/components/blocks/OfficialDataCard';
import { HeroMotion } from '@/components/brand/HeroMotion';
import { OrbitShield } from '@/components/brand/OrbitShield';
import { NorthStar } from '@/components/brand/Pathway';
import { HomeSearch } from '@/components/company/HomeSearch';
import { CityExplorer } from '@/components/map/CityExplorer';
import { MemberPanel } from '@/components/profile/MemberPanel';
import { SalaryBars } from '@/components/salary/SalaryBars';
import { getPublic } from '@/lib/backend';
import { HALLS } from '@/lib/halls';
import { COUNTY_MAP } from '@/lib/maps';
import { TAGLINE } from '@/lib/site';
import { LISTED_SALARY_SOURCES } from '@/lib/sources';

const tools = [
  { ...HALLS.interview, code: 'Interview', text: '面試流程、考題與心得' },
  { ...HALLS.salary, code: 'Salary', text: '公司與職稱薪資行情' },
  { name: 'Offer 比較', href: '/salary/offer', code: 'Offer', text: '比較底薪、獎金與總年薪' },
];

export default function HomePage() {
  return (
    <>
      <HeroMotion>
        <div aria-hidden className="hero-art">
          <div className="skyline" />
          <div className="aurora" />
        </div>
        <Container className="hero-content">
          <OrbitShield />
          <div className="home-copy">
            <p className="compass-label">
              <NorthStar />
              台灣公司面試與薪資查詢
            </p>
            <h1 id="home-title">
              {TAGLINE[0]}
              <span>{TAGLINE[1]}</span>
            </h1>
            <p className="hero-intro">查公司薪資、看面試心得，比較適合你的工作機會。</p>
          </div>
          <HomeSearch />
          <div className="progress-entry">
            <Link href="/progress/new">
              <ClipboardList aria-hidden size={17} /> 記錄應徵進度 <ArrowRight aria-hidden size={15} />
            </Link>
          </div>
        </Container>
      </HeroMotion>
      <Container as="nav" className="portal-grid" aria-label="職涯工具">
        {tools.map(({ name, href, code, text }, index) => (
          <Link className="portal-card" href={href} key={code}>
            <span className="portal-icon" aria-hidden>
              <svg
                viewBox="0 0 32 32"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {code === 'Interview' ? (
                  <>
                    <path d="M5 5h22a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H14l-7 5v-5H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" />
                    {[10, 16, 22].map((x) => (
                      <circle key={x} className="typing-dot" cx={x} cy="14" r="1" fill="currentColor" />
                    ))}
                  </>
                ) : code === 'Salary' ? (
                  <>
                    <path d="M4 4v24h25" />
                    {[10, 17, 24].map((x, i) => (
                      <path className="rising-bar" key={x} d={`M${x} 22v-${6 + 5 * i}`} strokeWidth="3.5" />
                    ))}
                  </>
                ) : (
                  <>
                    <path d="M16 3v25M9 28h14" />
                    <path className="balance-beam" d="M3 9l13-2 13 2M7 9 2 20q5 5 10 0L7 9Zm18 0-5 11q5 5 10 0L25 9Z" />
                  </>
                )}
              </svg>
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
        <Suspense
          fallback={
            <div aria-busy="true" aria-label="載入公司薪資排行" className="snapshot-skeleton min-h-64 rounded-3xl" />
          }
        >
          <SalarySnapshot />
        </Suspense>
        <Suspense
          fallback={
            <div aria-busy="true" aria-label="載入縣市資料" className="snapshot-skeleton mt-6 min-h-96 rounded-3xl" />
          }
        >
          <HomeMap />
        </Suspense>
      </Container>
    </>
  );
}

async function HomeMap() {
  const jobs = await getPublic<JobMap>('/jobs/map').catch(() => null);
  return (
    <CityExplorer
      shape={COUNTY_MAP}
      jobs={jobs?.importedAt ? { total: jobs.total, areas: jobs.areas, importedAt: jobs.importedAt } : null}
    />
  );
}

async function SalarySnapshot() {
  await connection();
  const [overview, list] = await Promise.all([
    getPublic<Overview>('/stats/overview').catch(() => null),
    getPublic<Paginated<CompanyListItem>>('/companies?sort=median&limit=5').catch(() => null),
  ]);
  const year = overview?.officialSalaryYear;
  const rows =
    list?.data.flatMap((company) => {
      const pay = company.official;
      if (!year || pay?.year !== year || !pay.medianAnnual) return [];
      return [
        {
          id: company.id,
          name: company.shortName ?? company.name,
          stockCode: company.stockCode,
          median: pay.medianAnnual,
          average: pay.averageAnnual,
        },
      ];
    }) ?? [];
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
            <SalaryBars rows={rows} />
            <OfficialSourceNote year={year} sources={LISTED_SALARY_SOURCES} />
          </>
        ) : (
          <p className="my-6 text-sm text-muted-foreground" role="status">
            目前無法顯示薪資排行，可前往薪資館查詢。
          </p>
        )}
      </section>
      <MemberPanel />
    </div>
  );
}
