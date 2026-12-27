import type { CompanyDetail } from '@careerpilot/shared';
import { EmptyState } from '@/components/blocks/EmptyState';
import { OfficialDataCard, OfficialSourceNote } from '@/components/blocks/OfficialDataCard';
import { SectionHeader } from '@/components/blocks/SectionHeader';
import { formatChangePct, formatWan } from '@/lib/format';
import { isListed, LISTED_SALARY_SOURCES, salarySource } from '@/lib/sources';

const SCOPE = '全公司非主管全時員工的全年薪資，不分職務';

export function OfficialPay({ company }: { company: CompanyDetail }) {
  const { official, market } = company;
  return (
    <section>
      <SectionHeader
        title="政府公開薪資"
        description="公司依規定申報的數字，不是網友投稿，也不代表特定職務的薪資。"
      />
      {official && isListed(market) ? (
        <div className="grid gap-4 md:grid-cols-2">
          <OfficialDataCard
            label="薪資中位數"
            value={official.medianAnnual === null ? '無資料' : formatWan(official.medianAnnual)}
            year={official.year}
            source={salarySource(official, market)}
            scope={SCOPE}
          >
            {official.medianChangePct !== null && (
              <p className="mt-1.5 text-sm font-medium tabular-nums">
                較前一年 {formatChangePct(official.medianChangePct)}
              </p>
            )}
          </OfficialDataCard>
          <OfficialDataCard
            label="薪資平均數"
            value={official.averageAnnual === null ? '無資料' : formatWan(official.averageAnnual)}
            year={official.year}
            source={salarySource(official, market)}
            scope={SCOPE}
          >
            <p className="mt-1.5 text-sm text-muted-foreground">
              平均數容易被少數高薪拉高，判斷一般水準請看中位數。
            </p>
          </OfficialDataCard>
        </div>
      ) : (
        <EmptyState
          title="沒有這家公司的政府薪資資料"
          description={
            isListed(market)
              ? '政府的開放資料檔沒有收錄這家公司，不代表它沒有申報，可以到公開資訊觀測站查詢。'
              : '政府只公開上市櫃公司的非主管薪資，這家公司沒有上市或上櫃。'
          }
        />
      )}
      <IndustryComparison company={company} />
    </section>
  );
}

function IndustryComparison({ company: { industry, industryOfficial, official } }: { company: CompanyDetail }) {
  if (!industryOfficial) return null;
  const { year, medianAnnual, companies } = industryOfficial;
  const own = official?.year === year ? official.medianAnnual : null;
  const difference = own && Math.round((own / medianAnnual - 1) * 1000) / 10;
  return (
    <div className="mt-4 rounded-[var(--radius-lg)] border bg-card p-5">
      <h3 className="font-semibold">和同產業比</h3>
      <p className="mt-2 leading-relaxed">
        {industry}有 {companies} 家上市櫃公司公布中位數，排在中間的是{' '}
        <strong className="tabular-nums">{formatWan(medianAnnual)}</strong>
        {difference === null
          ? '。'
          : difference === 0
            ? '，這家公司和它差不多。'
            : `，這家公司比它${difference > 0 ? '高' : '低'} ${Math.abs(difference)}%。`}
      </p>
      <div className="mt-3">
        <OfficialSourceNote year={year} sources={LISTED_SALARY_SOURCES} />
      </div>
    </div>
  );
}
