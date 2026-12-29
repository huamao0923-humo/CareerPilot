import Link from 'next/link';
import type { AdminLog, AdminQueue, Paginated } from '@careerpilot/shared';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { LogTable } from '@/components/admin/LogTable';
import { getAdminList, getOverview, requireStaff } from '@/lib/admin';
import { isAdmin } from '@/lib/staff';

const QUEUES: { queue: AdminQueue; href: string; label: string }[] = [
  { queue: 'submissions', href: '/admin/submissions', label: '投稿' },
  { queue: 'reports', href: '/admin/reports', label: '檢舉' },
  { queue: 'qa', href: '/admin/qa', label: '職稱問答' },
  { queue: 'progress', href: '/admin/progress', label: '進度回報' },
  { queue: 'workplace', href: '/admin/workplace', label: '工作體驗' },
  { queue: 'editorial', href: '/admin/editorial', label: '編輯內容' },
];
const COMPANY_QUEUE = {
  queue: 'companies' as const,
  href: '/admin/companies?status=PENDING',
  label: '網友新增的公司',
};
const RECENT_LOGS = 8;

export default async function AdminOverviewPage() {
  const canManage = isAdmin(await requireStaff());
  const { pending, companies, members } = await getOverview();
  const queues = canManage ? [...QUEUES, COMPANY_QUEUE] : QUEUES;

  return (
    <>
      <AdminHeader title="總覽" />
      <section aria-labelledby="pending-title">
        <h2 id="pending-title" className="mb-3 text-base font-bold">
          待處理
        </h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {queues.map(({ queue, href, label }) => (
            <li key={queue}>
              <Link href={href} className="block rounded-[var(--radius)] border bg-card p-4 hover:border-primary">
                <span className="block text-sm text-muted-foreground">{label}</span>
                <span
                  className={`mt-1 block text-3xl font-extrabold tabular-nums ${pending[queue] > 0 ? 'text-primary' : 'text-muted-foreground'}`}
                >
                  {pending[queue].toLocaleString('zh-TW')}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="totals-title" className="mt-8">
        <h2 id="totals-title" className="mb-3 text-base font-bold">
          網站
        </h2>
        <dl className="grid grid-cols-2 gap-4 rounded-[var(--radius)] border bg-card p-4 sm:grid-cols-4">
          <Total label="公開的公司" value={companies} />
          <Total label="會員" value={members.total} />
          <Total label="最近 7 天加入" value={members.newThisWeek} />
          <Total label="已停用帳號" value={members.suspended} />
        </dl>
      </section>

      {canManage && <RecentLogs />}
    </>
  );
}

function Total({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-xl font-bold tabular-nums">{value.toLocaleString('zh-TW')}</dd>
    </div>
  );
}

async function RecentLogs() {
  const { data } = await getAdminList<Paginated<AdminLog>>(`/admin/logs?limit=${RECENT_LOGS}`, '/admin');
  return (
    <section aria-labelledby="logs-title" className="mt-8">
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h2 id="logs-title" className="text-base font-bold">
          最近操作
        </h2>
        <Link href="/admin/logs" className="text-sm font-medium text-primary hover:underline">
          全部紀錄
        </Link>
      </div>
      {data.length > 0 ? <LogTable logs={data} /> : <p className="text-sm text-muted-foreground">還沒有操作紀錄。</p>}
    </section>
  );
}
