'use client';

import type { AdminWorkplace } from '@careerpilot/shared';
import { api } from '@/lib/api';
import { formatMonth } from '@/lib/format';
import { WORKPLACE_EMPLOYMENT_LABEL, WORKPLACE_THEMES } from '@/lib/workplace';
import { type ReviewView, StatsReviewTable } from './StatsReviewTable';

interface WorkplaceTableProps {
  reports: AdminWorkplace[];
  view: ReviewView;
  empty: React.ReactNode;
}

export function WorkplaceTable(props: WorkplaceTableProps) {
  return (
    <StatsReviewTable<AdminWorkplace>
      {...props}
      label="工作體驗清單"
      hint={
        <>
          <p>只列出 Email 已驗證的回報。單筆不會公開，計入後只出現在達到人數門檻的統計裡。</p>
          <p>
            可疑的情況：同一家公司短時間內多出很多筆，而且都是新帳號、回答一面倒。好評與負評用同一個標準。
          </p>
        </>
      }
      columns={[
        [
          '身分',
          ({ employment }) => <span className="whitespace-nowrap">{WORKPLACE_EMPLOYMENT_LABEL[employment]}</span>,
        ],
        ...WORKPLACE_THEMES.map(({ title, questions }): [string, (report: AdminWorkplace) => React.ReactNode] => [
          title,
          ({ answers }) => (
            <ul className="space-y-1">
              {questions.map(({ id, ask, options }) => {
                const answer = answers[id];
                return (
                  answer && (
                    <li key={id}>
                      <span className="text-muted-foreground">{ask}：</span>
                      {options[answer]}
                    </li>
                  )
                );
              })}
            </ul>
          ),
        ]),
        ['這家近 30 天', ({ recentForCompany }) => `${recentForCompany} 筆`],
        ['帳號建立', ({ author }) => <span className="whitespace-nowrap">{formatMonth(author.joinedMonth)}</span>],
        ['回報幾家', ({ author }) => author.reports],
      ]}
      review={api.reviewWorkplace}
    />
  );
}
