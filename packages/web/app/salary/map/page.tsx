import type { Metadata } from 'next';
import Link from 'next/link';
import { BriefcaseBusiness, Calculator } from 'lucide-react';
import { Container } from '@/components/blocks/Container';
import { OfficialSourceNote } from '@/components/blocks/OfficialDataCard';
import { PageHeader } from '@/components/blocks/PageHeader';
import { SectionHeader } from '@/components/blocks/SectionHeader';
import { StatCard } from '@/components/blocks/StatCard';
import { MapCredit } from '@/components/map/MapCredit';
import { TaiwanMap } from '@/components/map/TaiwanMap';
import { Button } from '@/components/ui/button';
import { formatChangePct, formatWan } from '@/lib/format';
import { CITY_NAMES, COUNTY_MAP } from '@/lib/maps';
import { buildHref, choiceParam, type SearchParams } from '@/lib/search-params';
import { cn } from '@/lib/utils';
import { AGE_GROUPS, LATEST_WAGES, NATIONAL, WAGE_YEAR } from '@/lib/wages';
import { AgeComparison } from './AgeComparison';
import { SalaryRank } from './SalaryRank';
import { WageTrend } from './WageTrend';

export const metadata: Metadata = {
  title: '全台薪資地圖：各縣市年薪中位數與薪資落點',
  description: `看各縣市、各年齡層的年薪中位數，算算你的年薪在全國落在哪個位置。主計總處 ${WAGE_YEAR} 年資料。`,
};

const AGE_KEYS = AGE_GROUPS.map(({ key }) => key);

export default async function SalaryMapPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const age = choiceParam(params.age, AGE_KEYS) ?? 'all';
  const city = choiceParam(params.city, CITY_NAMES);

  const ageLabel = AGE_GROUPS.find(({ key }) => key === age)!.label;
  const national = LATEST_WAGES[NATIONAL][age];
  const ranking = CITY_NAMES.flatMap((name) =>
    LATEST_WAGES[name] ? [{ name, median: LATEST_WAGES[name][age] }] : []
  ).sort((a, b) => b.median - a.median);
  // 中位數相同的縣市並列同一名
  const rankOf = (value: number) => ranking.filter(({ median: other }) => other > value).length + 1;
  const median = city && LATEST_WAGES[city]?.[age];
  const hrefFor = (next: { age?: string; city?: string }) => {
    const query = { age, city, ...next };
    return buildHref('/salary/map', { ...query, age: query.age === 'all' ? undefined : query.age });
  };
  const versusNational = (value: number) => formatChangePct(Math.round((value / national - 1) * 1000) / 10);

  return (
    <>
      <PageHeader
        hall="salary"
        title="全台薪資地圖"
        description="點地圖看各縣市的年薪中位數，再算算自己的位置。"
        actions={
          <Button asChild variant="outline">
            <a href="#rank">
              <Calculator /> 算我的薪資落點
            </a>
          </Button>
        }
      />

      <Container data-hall="salary" className="space-y-16 py-8 md:py-12">
        <section aria-label="薪資地圖">
          <nav aria-label="年齡" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
            {AGE_GROUPS.map(({ key, label }) => (
              <Link
                key={key}
                href={hrefFor({ age: key })}
                scroll={false}
                prefetch={false}
                aria-current={key === age ? 'true' : undefined}
                className={cn(
                  'inline-flex h-10 shrink-0 items-center rounded-full border px-4 text-sm font-semibold transition-colors',
                  key === age ? 'border-primary bg-primary text-primary-foreground' : 'bg-card hover:bg-muted'
                )}
              >
                {label}
              </Link>
            ))}
          </nav>

          <div className="mt-4 grid grid-cols-2 gap-3 md:gap-5">
            <StatCard label={`全國・${ageLabel}`} value={formatWan(national)} hint="年薪中位數" />
            {city ? (
              <StatCard
                label={`${city}・${ageLabel}`}
                value={median ? formatWan(median) : '無資料'}
                hint={
                  median
                    ? `比全國 ${versusNational(median)}，第\u00a0${rankOf(median)}\u00a0高`
                    : '主計總處沒有公布這個縣市'
                }
              />
            ) : (
              <StatCard
                label={`最高的縣市・${ageLabel}`}
                value={formatWan(ranking[0].median)}
                hint={`${ranking[0].name}，比全國 ${versusNational(ranking[0].median)}`}
              />
            )}
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start">
            <div className="rounded-[var(--radius-lg)] border bg-card p-4 sm:p-6">
              <TaiwanMap
                shape={COUNTY_MAP}
                label={`各縣市年薪中位數地圖，${ageLabel}`}
                values={Object.fromEntries(ranking.map(({ name, median: value }) => [name, value]))}
                format={formatWan}
                legend={`年薪中位數・${ageLabel}`}
                emptyLabel="沒有公布"
                hrefFor={(name) => hrefFor({ city: name })}
                selected={city}
              />
            </div>

            <div className="space-y-6">
              {city && median ? (
                <div className="space-y-8 rounded-[var(--radius-lg)] border bg-card p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-xl font-extrabold">{city}</h2>
                    <Link
                      href={hrefFor({ city: undefined })}
                      scroll={false}
                      className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
                    >
                      看縣市排行
                    </Link>
                  </div>
                  <AgeComparison city={city} />
                  <WageTrend city={city} />
                  <Button asChild variant="outline" className="w-full">
                    <Link href={buildHref('/jobs', { city })}>
                      <BriefcaseBusiness /> 看{city}的職缺
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className="rounded-[var(--radius-lg)] border bg-card p-5 sm:p-6">
                  <table className="w-full text-sm">
                    <caption className="mb-3 text-left text-xl font-extrabold text-heading">縣市排行・{ageLabel}</caption>
                    <thead>
                      <tr className="border-b text-left text-xs text-muted-foreground [&>th]:py-2 [&>th]:font-semibold">
                        <th scope="col" className="w-10">名次</th>
                        <th scope="col">縣市</th>
                        <th scope="col" className="text-right">年薪中位數</th>
                        <th scope="col" className="text-right">比全國</th>
                      </tr>
                    </thead>
                    <tbody className="tabular-nums">
                      {ranking.map(({ name, median: value }) => (
                        <tr key={name} className="border-b last:border-0 [&>*]:py-1.5">
                          <td className="text-muted-foreground">{rankOf(value)}</td>
                          <th scope="row" className="text-left">
                            <Link
                              href={hrefFor({ city: name })}
                              scroll={false}
                              prefetch={false}
                              className="inline-block py-1 font-semibold underline-offset-4 hover:underline"
                            >
                              {name}
                            </Link>
                          </th>
                          <td className="text-right font-semibold text-highlight-text">{formatWan(value)}</td>
                          <td className="text-right text-muted-foreground">{versusNational(value)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 space-y-1 text-xs leading-relaxed text-muted-foreground">
            <OfficialSourceNote year={WAGE_YEAR} sources={['DGBAS']} />
            <details>
              <summary className="w-fit cursor-pointer py-1">統計對象</summary>
              工業及服務業的本國籍全時員工，依工作地點計算，包含獎金與加班費；不含農林漁牧業、政府機關、小學以上公私立學校、宗教與職業團體。金門縣與連江縣沒有公布。
            </details>
            <MapCredit />
          </div>
        </section>

        <section id="rank" className="scroll-mt-24">
          <SectionHeader
            title="我的年薪落在哪裡"
            description="只在你的瀏覽器裡計算，不會上傳，也不會存下來。"
          />
          <SalaryRank cities={CITY_NAMES.filter((name) => LATEST_WAGES[name])} defaultCity={median ? city : undefined} />
        </section>
      </Container>
    </>
  );
}
