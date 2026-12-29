import Link from 'next/link';
import type { CompanyDetail, CompanyNoteTopic } from '@careerpilot/shared';
import { SectionHeader } from '@/components/blocks/SectionHeader';
import { StatCard } from '@/components/blocks/StatCard';
import { formatWan } from '@/lib/format';
import { companyHref } from '@/lib/halls';
import { CompanyGuide } from './CompanyGuide';
import { Departments } from './Departments';
import { OfficialPay } from './OfficialPay';

const linkClass = 'font-semibold text-primary underline-offset-4 hover:underline';

export function OverviewTab({ company }: { company: CompanyDetail }) {
  const { id, interviewStats, salaryStats, salaryEstimate } = company;
  const noteCount = (topic: CompanyNoteTopic) => company.notes?.notes.filter((note) => note.topic === topic).length ?? 0;
  const interviewNotes = noteCount('INTERVIEW');
  const salaryNotes = noteCount('SALARY');

  return (
    <>
      <OfficialPay company={company} />
      <section>
        <SectionHeader title="會員投稿" description="投稿經人工審核後才公開，不顯示會員的暱稱與 Email。" />
        <div className="grid gap-4 md:grid-cols-2">
          <StatCard
            label="面試心得"
            value={`${interviewStats.total} 篇`}
            hint={
              <Link href={companyHref(id, 'interview')} className={linkClass}>
                {interviewStats.total > 0
                  ? '看面試流程與考題'
                  : interviewNotes > 0
                    ? `先看 ${interviewNotes} 則面試重點整理`
                    : '還沒有人分享，去看看怎麼補上'}
              </Link>
            }
          />
          <StatCard
            label="總年薪中位數"
            value={
              salaryStats.medianTotalAnnual === null
                ? '人數還不夠'
                : formatWan(salaryStats.medianTotalAnnual)
            }
            hint={
              <Link href={companyHref(id, 'salary')} className={linkClass}>
                {salaryStats.medianTotalAnnual === null
                  ? salaryEstimate?.rows[0].range
                    ? '先看各職稱的推估年薪'
                    : salaryNotes > 0
                      ? `先看 ${salaryNotes} 則薪資重點整理`
                      : `滿 ${salaryStats.required} 人投稿才顯示，查看薪資`
                  : `${salaryStats.contributors} 人投稿，看薪資明細`}
              </Link>
            }
          />
        </div>
      </section>
      <CompanyGuide guide={company.guide} />
      <Departments departments={company.departments} />
    </>
  );
}
