import type { Metadata } from 'next';
import type { AdminLog, AdminLogTarget, Paginated } from '@careerpilot/shared';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { LogTable } from '@/components/admin/LogTable';
import { EmptyState } from '@/components/blocks/EmptyState';
import { Pagination } from '@/components/blocks/Pagination';
import { getAdminList, requireAdmin } from '@/lib/admin';
import { LOG_TARGET_LABEL } from '@/lib/admin-logs';
import { buildHref, choiceParam, pageParam, type SearchParams } from '@/lib/search-params';

export const metadata: Metadata = { title: '操作紀錄' };

const PATH = '/admin/logs';
const TARGETS = Object.keys(LOG_TARGET_LABEL) as AdminLogTarget[];

export default async function AdminLogsPage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const params = await searchParams;
  const page = pageParam(params.page);
  const target = choiceParam(params.target, TARGETS);
  const list = await getAdminList<Paginated<AdminLog>>(buildHref(PATH, { target, page }), PATH);

  return (
    <>
      <AdminHeader
        title="操作紀錄"
        description="誰在什麼時候審核、修改或停用了什麼。紀錄不能修改。"
        tabs={[undefined, ...TARGETS].map((option) => ({
          href: buildHref(PATH, { target: option }),
          label: option ? LOG_TARGET_LABEL[option] : '全部',
          active: option === target,
        }))}
      />
      {list.data.length > 0 ? <LogTable logs={list.data} /> : <EmptyState title="還沒有操作紀錄" />}
      <Pagination meta={list.meta} pathname={PATH} params={{ target }} />
    </>
  );
}
