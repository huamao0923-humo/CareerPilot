import Link from 'next/link';
import { Users } from 'lucide-react';
import type { CompanyDetail, CompanyWorkplace } from '@careerpilot/shared';
import { EmptyState } from '@/components/blocks/EmptyState';
import { SectionHeader } from '@/components/blocks/SectionHeader';
import { Button } from '@/components/ui/button';
import { getForVisitor } from '@/lib/backend';
import { SAMPLE_BAND_LABEL } from '@/lib/progress';
import { WORKPLACE_THEMES } from '@/lib/workplace';
import { Shares } from './ProgressStats';

/** 三項分開呈現，不合成總分。未達門檻只說人數還不夠，不透露目前幾人。 */
export async function WorkplaceTab({ company: { id } }: { company: CompanyDetail }) {
  const workplace = await getForVisitor<CompanyWorkplace>(`/companies/${id}/workplace`);
  if (!workplace) throw new Error(`讀不到 /companies/${id}/workplace`);
  const results = new Map(workplace.questions.map((result) => [result.question, result]));
  const report = (
    <Button asChild>
      <Link href={`/workplace/new?company=${id}`}>回報工作體驗</Link>
    </Button>
  );

  if (results.size === 0) {
    return (
      <EmptyState
        icon={<Users />}
        title="人數還不夠"
        description="這裡會顯示企業文化、職涯發展和教育訓練的員工回報。回報的人夠多才會公開，避免認出是誰。"
        action={report}
      />
    );
  }

  return (
    <section>
      <SectionHeader
        title="工作體驗"
        description="在職或離職 3 年內的網友點選回報，不是公司的說法。"
        action={report}
      />
      <div className="space-y-8">
        {WORKPLACE_THEMES.map(({ title, questions }) => {
          const shown = questions.flatMap((question) => {
            const result = results.get(question.id);
            return result ? { ...question, ...result } : [];
          });
          return (
            <div key={title}>
              <h3 className="font-bold">{title}</h3>
              {shown.length > 0 ? (
                <div className="mt-3 grid items-start gap-4 md:grid-cols-2">
                  {shown.map(({ id: question, ask, options, typical, sample, shares }) => (
                    <div key={question} className="min-w-0 rounded-[var(--radius-lg)] border bg-card p-5">
                      <h4 className="text-sm font-semibold text-muted-foreground">{ask}</h4>
                      <p className="mt-2 text-xl font-extrabold tracking-tight text-heading">{options[typical]}</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {SAMPLE_BAND_LABEL[sample]}回答，這是排在中間的答案
                      </p>
                      {shares && (
                        <div className="mt-5">
                          <Shares title="比例" rows={shares.map(({ answer, percent }) => [options[answer], percent])} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">人數還不夠，暫時沒有統計。</p>
              )}
            </div>
          );
        })}
        <p className="text-xs leading-relaxed text-muted-foreground">
          每題滿 3 人回答才顯示，滿 5 人才有比例；比例四捨五入到 10%，加起來不一定剛好 100%。
        </p>
      </div>
    </section>
  );
}
