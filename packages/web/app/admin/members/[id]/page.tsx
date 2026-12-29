import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import type { AdminMember, AdminQaPost, AdminSubmission, Paginated } from '@careerpilot/shared';
import { AdminEmpty } from '@/components/admin/AdminEmpty';
import { AdminHeader, AdminTabs } from '@/components/admin/AdminHeader';
import { MemberActions } from '@/components/admin/MemberActions';
import { QaQueue, SubmissionQueue } from '@/components/admin/queues';
import { Pagination } from '@/components/blocks/Pagination';
import { getAdminList, requireOwner } from '@/lib/admin';
import { getForMember } from '@/lib/backend';
import { formatDate } from '@/lib/format';
import { buildHref, choiceParam, idParam, pageParam, type SearchParams } from '@/lib/search-params';
import { ROLE_LABEL } from '@/lib/staff';

export const metadata: Metadata = { title: '會員內容' };

interface MemberPageProps {
  params: Promise<{ id: string }>;
  searchParams: SearchParams;
}

export default async function AdminMemberPage({ params, searchParams }: MemberPageProps) {
  const me = await requireOwner();
  const id = idParam((await params).id);
  if (!id) notFound();
  const path = `/admin/members/${id}`;
  const query = await searchParams;
  const tab = choiceParam(query.tab, ['qa'] as const);
  const page = pageParam(query.page);
  // 兩份都讀，分頁籤才能顯示數量
  const [member, submissions, posts] = await Promise.all([
    getForMember<AdminMember>(path, path),
    getAdminList<Paginated<AdminSubmission>>(buildHref(`${path}/submissions`, { page: tab ? 1 : page }), path),
    getAdminList<Paginated<AdminQaPost>>(buildHref(`${path}/qa`, { page: tab ? page : 1 }), path),
  ]);
  if (!member) notFound();

  const { meta } = tab ? posts : submissions;
  const empty = <AdminEmpty meta={meta} firstPage={buildHref(path, { tab })} />;

  return (
    <>
      <Link
        href="/admin/members"
        className="mb-3 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
      >
        <ChevronLeft aria-hidden className="size-4" /> 全部會員
      </Link>
      <AdminHeader
        title={member.nickname}
        description={[
          `${member.email}${member.emailVerified ? '' : '（未驗證）'}`,
          ROLE_LABEL[member.role],
          `${formatDate(member.createdAt)} 加入`,
          member.suspendedAt && `${formatDate(member.suspendedAt)} 停用`,
        ]
          .filter(Boolean)
          .join('・')}
      />
      <div className="mb-6 text-sm">
        <MemberActions member={member} viewer={me} />
      </div>
      <AdminTabs
        label="會員內容"
        className="mb-5"
        tabs={[
          { href: path, label: `投稿 ${submissions.meta.total}`, active: !tab },
          { href: buildHref(path, { tab: 'qa' }), label: `提問與回答 ${posts.meta.total}`, active: tab === 'qa' },
        ]}
      />
      {tab ? (
        <QaQueue key={`qa-${page}`} posts={posts.data} empty={empty} />
      ) : (
        <SubmissionQueue key={`submissions-${page}`} submissions={submissions.data} empty={empty} />
      )}
      <Pagination meta={meta} pathname={path} params={{ tab }} />
    </>
  );
}
