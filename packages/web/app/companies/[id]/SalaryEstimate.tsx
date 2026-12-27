import Link from 'next/link';
import { Calculator } from 'lucide-react';
import type { CompanySalaryEstimate } from '@careerpilot/shared';
import { OfficialSourceNote } from '@/components/blocks/OfficialDataCard';
import { SectionHeader } from '@/components/blocks/SectionHeader';
import { Badge } from '@/components/ui/badge';
import { formatAnnualBand, formatWan } from '@/lib/format';
import { LISTED_SALARY_SOURCES } from '@/lib/sources';

const VISIBLE_ROWS = 8;

/** 網友統計未達門檻時的站方推估；算法見 docs/SPEC.md「薪資推估」。 */
export function SalaryEstimate({ estimate }: { estimate: CompanySalaryEstimate | null }) {
  if (!estimate) return null;
  const { industry, wageYear, company, rows } = estimate;
  const { range } = rows[0];
  const estimated = range !== null;
  return (
    <section id="estimate" className="scroll-mt-24">
      <SectionHeader
        title={estimated ? '各職務年薪推估' : '同行業各職務年薪'}
        description={
          estimated
            ? '用政府資料推算，不是網友投稿，也不是公司公布的數字。'
            : '同行業的平均，不是這家公司的薪資。'
        }
        action={
          <Badge variant={estimated ? 'warning' : 'secondary'}>
            {estimated && <Calculator aria-hidden />}
            {estimated ? '站方推估' : '政府資料'}
          </Badge>
        }
      />
      {!estimated && (
        <p className="mb-4 rounded-[var(--radius-lg)] border bg-card p-5 text-sm leading-relaxed">
          {company === null
            ? '這家公司沒有可以比較的年薪中位數，所以無法推估各職務的薪資。'
            : `這家公司的年薪中位數只有${industry}上市櫃公司的 ${company.ratio} 倍，差距太大，推算各職務會失真，所以不推估。`}
        </p>
      )}
      <EstimateTable rows={rows.slice(0, VISIBLE_ROWS)} estimate={estimate} />
      {rows.length > VISIBLE_ROWS && (
        <details className="mt-3">
          <summary className="cursor-pointer py-2 text-sm font-semibold text-primary">
            再看 {rows.length - VISIBLE_ROWS} 列職務
          </summary>
          <EstimateTable rows={rows.slice(VISIBLE_ROWS)} estimate={estimate} />
        </details>
      )}
      <div className="mt-4 space-y-1 text-sm leading-relaxed text-muted-foreground">
        <p>包含各種年資與大小公司，新人通常會比較低。</p>
        {range && company && (
          <details>
            <summary className="w-fit cursor-pointer py-1 font-semibold text-primary">怎麼算的</summary>
            以{industry}該職務的平均全年薪資為準，再依公司年薪中位數和{industry}上市櫃公司的差距（
            {company.ratio} 倍）調整。
            {range.max === null
              ? '差距超過兩倍，上限抓不準，所以只給下限。'
              : '政府資料看不出差距來自哪些職務，所以只給範圍，至少抓上下一成。'}
          </details>
        )}
        <OfficialSourceNote year={wageYear} sources={['MOL']} />
        {company && <OfficialSourceNote year={company.year} sources={LISTED_SALARY_SOURCES} />}
      </div>
    </section>
  );
}

function EstimateTable({ rows, estimate }: { rows: CompanySalaryEstimate['rows']; estimate: CompanySalaryEstimate }) {
  const { industry, wageYear } = estimate;
  const estimated = rows[0].range !== null;
  return (
    <table className="salary-table w-full text-sm">
      <caption className="sr-only">
        {estimated ? '各職務推估年薪與' : ''}
        {industry}各職務平均全年薪資
      </caption>
      <thead>
        <tr className="border-b text-left text-xs text-muted-foreground [&>th]:px-3 [&>th]:py-3 [&>th]:align-bottom [&>th]:font-semibold sm:[&>th]:px-5">
          <th scope="col">職務</th>
          {estimated && (
            <th scope="col" className="text-right">
              推估年薪
            </th>
          )}
          <th scope="col" className="text-right">
            {industry}平均（{wageYear} 年）
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ roles, industryAnnual, range }) => (
          <tr key={roles[0].slug} className="border-b last:border-b-0 [&>*]:px-3 [&>*]:py-3 sm:[&>*]:px-5">
            <th scope="row" className="text-left font-medium leading-relaxed">
              {roles.map(({ slug, name }, index) => (
                <span key={slug}>
                  {index > 0 && '、'}
                  <Link href={`/salary/roles/${slug}`} prefetch={false} className="underline-offset-4 hover:underline">
                    {name}
                  </Link>
                </span>
              ))}
            </th>
            {range && (
              <td className="whitespace-nowrap text-right font-semibold tabular-nums">{formatAnnualBand(range)}</td>
            )}
            <td className="whitespace-nowrap text-right tabular-nums text-muted-foreground">
              {formatWan(industryAnnual)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
