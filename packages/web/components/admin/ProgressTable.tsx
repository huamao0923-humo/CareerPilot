'use client';

import type { AdminProgress } from '@careerpilot/shared';
import { api } from '@/lib/api';
import { formatMonth } from '@/lib/format';
import {
  PROGRESS_OUTCOME_LABEL,
  PROGRESS_STAGE_LABEL,
  SALARY_TIMING_LABEL,
  WAIT_BAND_LABEL,
} from '@/lib/progress';
import { type ReviewView, StatsReviewTable } from './StatsReviewTable';

interface ProgressTableProps {
  reports: AdminProgress[];
  view: ReviewView;
  empty: React.ReactNode;
}

export function ProgressTable(props: ProgressTableProps) {
  return (
    <StatsReviewTable
      {...props}
      label="進度回報清單"
      hint={
        <>
          <p>只列出本人同意計入、且 Email 已驗證的回報。單筆不會公開，計入後只出現在達到人數門檻的統計裡。</p>
          <p>
            可疑的情況：新帳號集中回報同一家公司，或同一個帳號對同一家公司回報很多筆。「回報數」與「同公司」是這位作者同意計入的筆數。
          </p>
        </>
      }
      columns={[
        ['職稱', ({ role }) => role.name],
        ['關卡', ({ stage }) => PROGRESS_STAGE_LABEL[stage]],
        ['結果', ({ outcome }) => PROGRESS_OUTCOME_LABEL[outcome]],
        ['月份', ({ month }) => <span className="whitespace-nowrap">{formatMonth(month)}</span>],
        [
          '等多久',
          ({ waitBand }) => <span className="whitespace-nowrap">{waitBand ? WAIT_BAND_LABEL[waitBand] : '－'}</span>,
        ],
        ['何時說薪資', ({ salaryTiming }) => (salaryTiming ? SALARY_TIMING_LABEL[salaryTiming] : '未填')],
        ['帳號建立', ({ author }) => <span className="whitespace-nowrap">{formatMonth(author.joinedMonth)}</span>],
        ['回報數', ({ author }) => author.reports],
        ['同公司', ({ author }) => author.reportsForCompany],
      ]}
      review={api.reviewProgress}
    />
  );
}
