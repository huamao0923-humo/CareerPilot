import type { Metadata } from 'next';
import type { AdminSubmission, Paginated } from '@careerpilot/shared';
import { AdminEmpty } from '@/components/admin/AdminEmpty';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { SubmissionQueue } from '@/components/admin/queues';
import { Pagination } from '@/components/blocks/Pagination';
import { getAdminList } from '@/lib/admin';
import { SUBMISSION_STATUS_LABEL } from '@/lib/labels';
import { buildHref, choiceParam, pageParam, type SearchParams } from '@/lib/search-params';

export const metadata: Metadata = { title: '投稿' };

const PATH = '/admin/submissions';
const VIEWS = ['PENDING', 'PUBLISHED', 'HIDDEN', 'REJECTED', 'ALL'] as const;

export default async function AdminSubmissionsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const page = pageParam(params.page);
  const status = choiceParam(params.status, VIEWS) ?? 'PENDING';
  const list = await getAdminList<Paginated<AdminSubmission>>(buildHref(PATH, { status: status === 'ALL' ? undefined : status, page }), PATH);

  return (
    <>
      <AdminHeader
        title="投稿"
        tabs={VIEWS.map((view) => ({
          href: buildHref(PATH, { status: view }),
          label: view === 'ALL' ? '全部' : SUBMISSION_STATUS_LABEL[view],
          active: view === status,
        }))}
      />
      {/* 換清單時重新掛載，不沿用上一份清單的選取位置 */}
      <SubmissionQueue
        key={`${status}-${page}`}
        submissions={list.data}
        empty={<AdminEmpty meta={list.meta} firstPage={buildHref(PATH, { status })} />}
      />
      <Pagination meta={list.meta} pathname={PATH} params={{ status }} />
    </>
  );
}
