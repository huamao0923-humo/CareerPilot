import type { Metadata } from 'next';
import type { AdminWorkplace, Paginated } from '@careerpilot/shared';
import { AdminEmpty } from '@/components/admin/AdminEmpty';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { WorkplaceTable } from '@/components/admin/WorkplaceTable';
import { Pagination } from '@/components/blocks/Pagination';
import { getAdminList } from '@/lib/admin';
import { buildHref, choiceParam, pageParam, type SearchParams } from '@/lib/search-params';

export const metadata: Metadata = { title: '工作體驗' };

const PATH = '/admin/workplace';
const VIEWS = ['PENDING', 'INCLUDED', 'EXCLUDED'] as const;
const VIEW_LABEL = { PENDING: '待審', INCLUDED: '已計入', EXCLUDED: '不計入' };

export default async function AdminWorkplacePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const page = pageParam(params.page);
  const status = choiceParam(params.status, VIEWS) ?? 'PENDING';
  const list = await getAdminList<Paginated<AdminWorkplace>>(buildHref(PATH, { status, page, limit: 50 }), PATH);

  return (
    <>
      <AdminHeader
        title="工作體驗"
        tabs={VIEWS.map((view) => ({
          href: buildHref(PATH, { status: view }),
          label: VIEW_LABEL[view],
          active: view === status,
        }))}
      />
      {/* 換清單時重新掛載，不沿用上一份清單的選取位置 */}
      <WorkplaceTable
        key={`${status}-${page}`}
        reports={list.data}
        view={status}
        empty={<AdminEmpty meta={list.meta} firstPage={buildHref(PATH, { status })} />}
      />
      <Pagination meta={list.meta} pathname={PATH} params={{ status }} />
    </>
  );
}
