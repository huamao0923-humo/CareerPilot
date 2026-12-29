import type { Metadata } from 'next';
import Link from 'next/link';
import type { AdminMember, Paginated } from '@careerpilot/shared';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { AdminSearch } from '@/components/admin/AdminSearch';
import { AdminTable } from '@/components/admin/AdminTable';
import { MemberActions } from '@/components/admin/MemberActions';
import { EmptyState } from '@/components/blocks/EmptyState';
import { Pagination } from '@/components/blocks/Pagination';
import { Badge } from '@/components/ui/badge';
import { getAdminList, requireAdmin } from '@/lib/admin';
import { formatDate } from '@/lib/format';
import { buildHref, choiceParam, pageParam, textParam, type SearchParams } from '@/lib/search-params';
import { ROLE_LABEL } from '@/lib/staff';

export const metadata: Metadata = { title: '會員' };

const PATH = '/admin/members';
const VIEWS = [undefined, 'STAFF', 'SUSPENDED'] as const;
const VIEW_LABEL = { STAFF: '管理人員', SUSPENDED: '已停用' };

export default async function AdminMembersPage({ searchParams }: { searchParams: SearchParams }) {
  const me = await requireAdmin();
  const isOwner = me.role === 'OWNER';
  const params = await searchParams;
  const page = pageParam(params.page);
  const q = textParam(params.q);
  const filter = choiceParam(params.filter, ['STAFF', 'SUSPENDED'] as const);
  const list = await getAdminList<Paginated<AdminMember>>(buildHref(PATH, { q, filter, page }), PATH);

  return (
    <>
      <AdminHeader
        title="會員"
        description={`共 ${list.meta.total.toLocaleString('zh-TW')} 人。${isOwner ? '點會員名稱可以看對方寫的投稿與問答，只有最高管理員看得到。' : '投稿是匿名的，這裡只有數量，看不到誰寫了哪一篇。'}`}
        tabs={VIEWS.map((view) => ({
          href: buildHref(PATH, { q, filter: view }),
          label: view ? VIEW_LABEL[view] : '全部',
          active: view === filter,
        }))}
      />
      <AdminSearch path={PATH} label="Email 或暱稱" q={q} keep={{ filter }} />
      {list.data.length > 0 ? (
        <AdminTable label="會員清單" columns={['會員', '身分', '加入日期', '投稿', '問答', '操作']}>
          {list.data.map((member) => (
            <tr key={member.id}>
              <td className="px-4 py-3">
                {isOwner ? (
                  <Link href={`${PATH}/${member.id}`} className="font-semibold text-primary hover:underline">
                    {member.nickname}
                  </Link>
                ) : (
                  <span className="block font-semibold">{member.nickname}</span>
                )}
                <span className="block text-xs text-muted-foreground">
                  {member.email}
                  {!member.emailVerified && '（未驗證）'}
                </span>
              </td>
              <td className="px-4 py-3">
                <span className="flex flex-wrap gap-1">
                  <Badge variant={member.role === 'USER' ? 'secondary' : 'accent'}>{ROLE_LABEL[member.role]}</Badge>
                  {member.suspendedAt && (
                    <Badge variant="destructive">{formatDate(member.suspendedAt)} 停用</Badge>
                  )}
                </span>
              </td>
              <td className="px-4 py-3 whitespace-nowrap tabular-nums">{formatDate(member.createdAt)}</td>
              <td className="px-4 py-3 tabular-nums">{member.submissionCount}</td>
              <td className="px-4 py-3 tabular-nums">{member.qaPostCount}</td>
              <td className="px-4 py-3">
                <MemberActions member={member} viewer={me} />
              </td>
            </tr>
          ))}
        </AdminTable>
      ) : (
        <EmptyState title="沒有符合的會員" />
      )}
      <Pagination meta={list.meta} pathname={PATH} params={{ q, filter }} />
    </>
  );
}
