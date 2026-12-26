import Link from 'next/link';
import { MessagesSquare } from 'lucide-react';
import type { CompanyDetail, InterviewListItem, Paginated } from '@careerpilot/shared';
import { EmptyState } from '@/components/blocks/EmptyState';
import { Pagination } from '@/components/blocks/Pagination';
import { SectionHeader } from '@/components/blocks/SectionHeader';
import { InterviewCard } from '@/components/interview/InterviewCard';
import { Button } from '@/components/ui/button';
import { getForVisitor } from '@/lib/backend';
import { companyHref } from '@/lib/halls';
import { buildHref } from '@/lib/search-params';

const NOT_ENOUGH = '樣本不足';

export async function InterviewTab({ company, page }: { company: CompanyDetail; page: number }) {
  const { id, interviewStats } = company;
  const interviews = await getForVisitor<Paginated<InterviewListItem>>(
    buildHref('/interviews', { companyId: id, page }),
  );
  if (!interviews) throw new Error('讀不到 /interviews');
  const { data, meta } = interviews;

  if (meta.total === 0) {
    return (
      <EmptyState
        icon={<MessagesSquare />}
        title="還沒有這家公司的面試心得"
        description="如果你面試過這家公司，可以匿名寫下流程與考題，通過審核後會出現在這裡。"
        action={
          <Button asChild>
            <Link href={buildHref('/share', { from: 'interview', company: id })}>分享我的面試</Link>
          </Button>
        }
      />
    );
  }

  const { offerRate, averageDifficulty } = interviewStats;
  const summary: Array<[label: string, value: string, hint: string]> = [
    ['面試心得', `${meta.total} 篇`, '人工審核後才公開'],
    [
      '投稿者的錄取比例',
      offerRate === null ? NOT_ENOUGH : `${Math.round(offerRate)}%`,
      offerRate === null ? '至少 3 人投稿且已有結果才顯示' : '不含還在等通知的人；婉拒 Offer 也算錄取',
    ],
    [
      '平均難度',
      averageDifficulty === null ? NOT_ENOUGH : `${averageDifficulty.toFixed(1)} / 5`,
      averageDifficulty === null ? '至少 3 人投稿才顯示' : '1 最簡單，5 最難',
    ],
  ];
  return (
    <section>
      <SectionHeader
        title="面試心得"
        description="由網友匿名投稿。會投稿的人不一定有代表性，不等於公司實際的錄取率。"
      />
      <dl className="data-panel mb-4 grid gap-5 sm:grid-cols-3 sm:gap-0 sm:divide-x">
        {summary.map(([label, value, hint]) => (
          <div key={label} className="sm:px-5 sm:first:pl-0 sm:last:pr-0">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-2xl font-extrabold tracking-tight tabular-nums text-heading">{value}</dd>
            <dd className="mt-1 text-xs leading-relaxed text-muted-foreground">{hint}</dd>
          </div>
        ))}
      </dl>
      {data.length > 0 ? (
        <>
          <ul className="space-y-3">
            {data.map((interview) => (
              <InterviewCard key={interview.publicId} interview={interview} hideCompany />
            ))}
          </ul>
          <Pagination meta={meta} pathname={companyHref(id)} params={{ tab: 'interview' }} />
        </>
      ) : (
        <EmptyState
          title={`沒有第 ${page} 頁`}
          action={
            <Button asChild variant="outline">
              <Link href={companyHref(id, 'interview')}>回到第一頁</Link>
            </Button>
          }
        />
      )}
    </section>
  );
}
