import type { Metadata } from 'next';
import type { AdminReport, Paginated } from '@careerpilot/shared';
import { AdminEmpty } from '@/components/admin/AdminEmpty';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { ReportQueue } from '@/components/admin/queues';
import { Pagination } from '@/components/blocks/Pagination';
import { getAdminList } from '@/lib/admin';
import { buildHref, choiceParam, pageParam, type SearchParams } from '@/lib/search-params';

export const metadata: Metadata = { title: '檢舉' };

const PATH = '/admin/reports';
const VIEWS = ['OPEN', 'RESOLVED'] as const;
const VIEW_LABEL = { OPEN: '待處理', RESOLVED: '已結案' };

export default async function AdminReportsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const page = pageParam(params.page);
  const status = choiceParam(params.status, VIEWS) ?? 'OPEN';
  const list = await getAdminList<Paginated<AdminReport>>(buildHref(PATH, { status, page }), PATH);

  return (
    <>
      <AdminHeader
        title="檢舉"
        tabs={VIEWS.map((view) => ({
          href: buildHref(PATH, { status: view }),
          label: VIEW_LABEL[view],
          active: view === status,
        }))}
      />
      {/* 換清單時重新掛載，不沿用上一份清單的選取位置 */}
      <ReportQueue
        key={`${status}-${page}`}
        reports={list.data}
        empty={<AdminEmpty meta={list.meta} firstPage={buildHref(PATH, { status })} />}
      />
      <Pagination meta={list.meta} pathname={PATH} params={{ status }} />
    </>
  );
}
