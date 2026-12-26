import type { MySubmission } from '@careerpilot/shared';
import { formatMoney, formatMonth } from '@/lib/format';
import { INTERVIEW_RESULT_LABEL, OVERTIME_LABEL, SALARY_KIND_LABEL } from '@/lib/labels';

/** 投稿的完整內容，含原始薪資。只給作者本人與審核員看。 */
export function SubmissionContent({ interview, salary }: Pick<MySubmission, 'interview' | 'salary'>) {
  return (
    <div className="space-y-6 text-sm leading-relaxed">
      {interview && (
        <section>
          <h3 className="font-bold">面試</h3>
          <Facts
            items={[
              ['面試月份', formatMonth(interview.interviewMonth)],
              ['結果', INTERVIEW_RESULT_LABEL[interview.result]],
              ['難度', `${interview.difficulty} / 5`],
              ['面試關卡', interview.rounds == null ? '未填' : `${interview.rounds} 關`],
            ]}
          />
          <h4 className="mt-4 font-semibold">流程</h4>
          <p className="mt-1 whitespace-pre-wrap break-words">{interview.process}</p>
          {!!interview.questions?.length && (
            <>
              <h4 className="mt-4 font-semibold">考題</h4>
              <ol className="mt-1 list-decimal space-y-1 pl-5">
                {interview.questions.map((question, index) => (
                  <li key={index} className="break-words">
                    {question}
                  </li>
                ))}
              </ol>
            </>
          )}
          {interview.advice && (
            <>
              <h4 className="mt-4 font-semibold">建議</h4>
              <p className="mt-1 whitespace-pre-wrap break-words">{interview.advice}</p>
            </>
          )}
        </section>
      )}
      {salary && (
        <section>
          <h3 className="font-bold">薪資</h3>
          <Facts
            items={[
              ['類型', SALARY_KIND_LABEL[salary.kind]],
              ['年度', `${salary.year} 年`],
              ['年資', `${salary.yearsExperience} 年`],
              ['加班', salary.overtime ? OVERTIME_LABEL[salary.overtime] : '未填'],
              ['月底薪', formatMoney(salary.baseMonthly)],
              ['保障年終', `${salary.guaranteedBonusMonths} 個月`],
              ['三節獎金', formatMoney(salary.holidayBonusAnnual)],
              ['變動獎金與分紅', formatMoney(salary.variableBonusAnnual)],
              ['股票', formatMoney(salary.stockAnnual)],
              ['保障年薪', formatMoney(salary.guaranteedAnnual)],
              ['總年薪', formatMoney(salary.totalAnnual)],
            ]}
          />
        </section>
      )}
    </div>
  );
}

export function Facts({ items }: { items: Array<[label: string, value: React.ReactNode]> }) {
  return (
    <dl className="mt-2 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-4">
      {items.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className="break-words font-medium tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
