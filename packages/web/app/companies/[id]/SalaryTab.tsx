import { notFound } from 'next/navigation';
import type { CompanyDetail, CompanySalaryList, SalaryListItem, SalaryStats } from '@careerpilot/shared';
import { SampleNotice } from '@/components/blocks/SampleNotice';
import { SectionHeader } from '@/components/blocks/SectionHeader';
import { StatCard } from '@/components/blocks/StatCard';
import { ReportDialog } from '@/components/report/ReportDialog';
import { Badge } from '@/components/ui/badge';
import { getForVisitor } from '@/lib/backend';
import { formatAnnualBand, formatMoney, formatWan, formatYearsBand } from '@/lib/format';
import { OVERTIME_LABEL, SALARY_KIND_LABEL } from '@/lib/labels';
import { CompanyNotes } from './CompanyNotes';
import { OfficialPay } from './OfficialPay';
import { SalaryEstimate } from './SalaryEstimate';

export async function SalaryTab({ company }: { company: CompanyDetail }) {
  const salaries = await getForVisitor<CompanySalaryList>(`/companies/${company.id}/salaries`);
  if (!salaries) notFound();
  return (
    <>
      <OfficialPay company={company} />
      <CompanyNotes content={company.notes} topic="SALARY" />
      <section>
        <SectionHeader
          title="網友投稿薪資"
          description="匿名投稿，人工審核後才公開。不分職務，和政府資料分開計算。"
        />
        {company.salaryStats.medianTotalAnnual === null && (
          <SampleNotice required={company.salaryStats.required} subject="薪資統計與明細" shareFrom="salary" />
        )}
        <Stats stats={company.salaryStats} />
        {salaries.data.length > 0 && (
          <>
            <h3 className="mt-8 font-semibold">明細</h3>
            <p className="mt-1 text-sm text-muted-foreground">總年薪與年資只顯示區間，避免認出是誰。</p>
            <ul className="mt-4 divide-y rounded-[var(--radius-lg)] border bg-card">
              {salaries.data.map((salary) => (
                <SalaryRow key={salary.publicId} salary={salary} />
              ))}
            </ul>
          </>
        )}
      </section>
      <SalaryEstimate estimate={company.salaryEstimate} />
    </>
  );
}

function Stats({ stats }: { stats: SalaryStats }) {
  const { medianTotalAnnual, p25TotalAnnual, p75TotalAnnual, medianGuaranteedAnnual, medianBaseMonthly } = stats;
  if (medianTotalAnnual === null || medianGuaranteedAnnual === null || medianBaseMonthly === null) return null;
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <StatCard
        label="總年薪中位數"
        value={formatWan(medianTotalAnnual)}
        hint={
          p25TotalAnnual !== null && p75TotalAnnual !== null
            ? `中間一半的人落在 ${formatWan(p25TotalAnnual)}到 ${formatWan(p75TotalAnnual)}`
            : `${stats.contributors} 人投稿，人數還少，只取較粗的約數；滿 5 人會再顯示區間`
        }
      />
      <StatCard label="保障年薪中位數" value={formatWan(medianGuaranteedAnnual)} hint="只算月底薪與保障年終" />
      <StatCard label="月底薪中位數" value={formatMoney(medianBaseMonthly)} hint="不含獎金與津貼" />
    </div>
  );
}

function SalaryRow({ salary }: { salary: SalaryListItem }) {
  return (
    <li className="flex items-start justify-between gap-3 p-5">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="font-semibold">{salary.role.name}</h4>
          {salary.disputed && <Badge variant="warning">涉及爭議</Badge>}
        </div>
        <p className="mt-1 text-lg font-bold tabular-nums">{formatAnnualBand(salary.totalAnnualBand)}</p>
        <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm tabular-nums text-muted-foreground">
          <span>
            {salary.year} 年{SALARY_KIND_LABEL[salary.kind]}
          </span>
          <span>年資 {formatYearsBand(salary.yearsBand)}</span>
          {salary.overtime && <span>{OVERTIME_LABEL[salary.overtime]}</span>}
        </p>
      </div>
      <ReportDialog targetType="SALARY" publicId={salary.publicId} />
    </li>
  );
}
