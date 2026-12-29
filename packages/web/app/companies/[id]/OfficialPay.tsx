import type { CompanyDetail } from '@careerpilot/shared';
import { EmptyState } from '@/components/blocks/EmptyState';
import { OfficialSourceNote } from '@/components/blocks/OfficialDataCard';
import { SectionHeader } from '@/components/blocks/SectionHeader';
import { formatChangePct, formatWan } from '@/lib/format';
import { isListed, LISTED_SALARY_SOURCES, salarySource } from '@/lib/sources';

/** 政府公開薪資：這家公司與同產業放在同一張卡，來源只標一次。 */
export function OfficialPay({ company }: { company: CompanyDetail }) {
  const { industry, industryOfficial, market } = company;
  const official = isListed(market) ? company.official : null;
  const figures: Array<[label: string, value: number | null, hint: string | null]> = [];
  if (official) {
    const { medianAnnual, medianChangePct, averageAnnual } = official;
    figures.push(
      ['薪資中位數', medianAnnual, medianChangePct === null ? null : `較前一年 ${formatChangePct(medianChangePct)}`],
      ['薪資平均數', averageAnnual, '容易被少數高薪拉高'],
    );
  }
  if (industryOfficial) {
    const { year, medianAnnual, companies } = industryOfficial;
    const own = official?.year === year ? official.medianAnnual : null;
    const difference = own && Math.round((own / medianAnnual - 1) * 1000) / 10;
    figures.push([
      `${industry}中位數`,
      medianAnnual,
      difference === null
        ? `${companies} 家上市櫃公司的中間值`
        : difference === 0
          ? '這家公司和同產業差不多'
          : `這家公司${difference > 0 ? '高' : '低'} ${Math.abs(difference)}%`,
    ]);
  }
  const years = [...new Set([official?.year, industryOfficial?.year])].filter((year) => year !== undefined);

  return (
    <section>
      <SectionHeader title="政府公開薪資" description="全公司非主管全時員工的年薪，不分職稱。" />
      {!official && (
        <EmptyState
          title="沒有這家公司的政府薪資資料"
          description={
            isListed(market)
              ? '政府的開放資料檔沒有收錄這家公司，不代表它沒有申報，可以到公開資訊觀測站查詢。'
              : '政府只公開上市櫃公司的非主管薪資，這家公司沒有上市或上櫃。'
          }
        />
      )}
      {figures.length > 0 && (
        <div className={official ? 'data-panel border' : 'data-panel mt-4 border'}>
          <dl className="grid gap-5 sm:auto-cols-fr sm:grid-flow-col sm:gap-0 sm:divide-x">
            {figures.map(([label, value, hint]) => (
              <div key={label} className="sm:px-5 sm:first:pl-0 sm:last:pr-0">
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="mt-1 text-2xl font-extrabold tracking-tight tabular-nums text-heading">
                  {value === null ? '無資料' : formatWan(value)}
                </dd>
                {hint && <dd className="mt-1 text-sm text-muted-foreground">{hint}</dd>}
              </div>
            ))}
          </dl>
          <div className="mt-5">
            {years.map((year) => (
              <OfficialSourceNote
                key={year}
                year={year}
                sources={
                  industryOfficial?.year !== year && official && isListed(market)
                    ? [salarySource(official, market)]
                    : LISTED_SALARY_SOURCES
                }
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
