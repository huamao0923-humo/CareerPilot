import type { Metadata } from 'next';
import type { AdminEditorialItem, Paginated } from '@careerpilot/shared';
import { AdminEmpty } from '@/components/admin/AdminEmpty';
import { AdminHeader, AdminTabs } from '@/components/admin/AdminHeader';
import { EDITORIAL_KIND_LABEL, EDITORIAL_STATUS_LABEL, type EditorialKind } from '@/components/admin/editorial-labels';
import { EditorialQueue } from '@/components/admin/queues';
import { Pagination } from '@/components/blocks/Pagination';
import { getAdminList } from '@/lib/admin';
import { buildHref, choiceParam, pageParam, type SearchParams } from '@/lib/search-params';

export const metadata: Metadata = { title: '編輯內容' };

const PATH = '/admin/editorial';
const VIEWS = ['PENDING', 'PUBLISHED', 'WITHDRAWN'] as const;
const KINDS = Object.keys(EDITORIAL_KIND_LABEL) as EditorialKind[];

export default async function AdminEditorialPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const page = pageParam(params.page);
  const status = choiceParam(params.status, VIEWS) ?? 'PENDING';
  const kind = choiceParam(params.kind, KINDS);
  const list = await getAdminList<Paginated<AdminEditorialItem>>(buildHref(PATH, { status, kind, page }), PATH);

  return (
    <>
      <AdminHeader
        title="編輯內容"
        description={`站方整理的公司與職稱說明，核可後才會公開。這份清單共 ${list.meta.total} 筆。`}
        tabs={VIEWS.map((view) => ({
          href: buildHref(PATH, { status: view, kind }),
          label: EDITORIAL_STATUS_LABEL[view],
          active: view === status,
        }))}
      />
      <AdminTabs
        label="編輯內容種類"
        className="mb-5"
        tabs={[undefined, ...KINDS].map((option) => ({
          href: buildHref(PATH, { status, kind: option }),
          label: option ? EDITORIAL_KIND_LABEL[option] : '全部種類',
          active: option === kind,
        }))}
      />
      {/* 換清單時重新掛載，不沿用上一份清單的選取位置 */}
      <EditorialQueue
        key={`${status}-${kind}-${page}`}
        items={list.data}
        empty={<AdminEmpty meta={list.meta} firstPage={buildHref(PATH, { status, kind })} />}
      />
      <Pagination meta={list.meta} pathname={PATH} params={{ status, kind }} />
    </>
  );
}
