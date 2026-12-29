import type { Metadata } from 'next';
import type { AdminQaPost, Paginated } from '@careerpilot/shared';
import { AdminEmpty } from '@/components/admin/AdminEmpty';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { QaQueue } from '@/components/admin/queues';
import { Pagination } from '@/components/blocks/Pagination';
import { getAdminList } from '@/lib/admin';
import { SUBMISSION_STATUS_LABEL } from '@/lib/labels';
import { buildHref, choiceParam, pageParam, type SearchParams } from '@/lib/search-params';

export const metadata: Metadata = { title: '職稱問答' };

const PATH = '/admin/qa';
const VIEWS = ['PENDING', 'PUBLISHED', 'HIDDEN', 'REJECTED'] as const;

export default async function AdminQaPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const page = pageParam(params.page);
  const status = choiceParam(params.status, VIEWS) ?? 'PENDING';
  const list = await getAdminList<Paginated<AdminQaPost>>(buildHref(PATH, { status, page }), PATH);

  return (
    <>
      <AdminHeader
        title="職稱問答"
        tabs={VIEWS.map((view) => ({
          href: buildHref(PATH, { status: view }),
          label: SUBMISSION_STATUS_LABEL[view],
          active: view === status,
        }))}
      />
      {/* 換清單時重新掛載，不沿用上一份清單的選取位置 */}
      <QaQueue
        key={`${status}-${page}`}
        posts={list.data}
        empty={<AdminEmpty meta={list.meta} firstPage={buildHref(PATH, { status })} />}
      />
      <Pagination meta={list.meta} pathname={PATH} params={{ status }} />
    </>
  );
}
