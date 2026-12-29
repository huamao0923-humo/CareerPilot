import type { Metadata } from 'next';
import { AdminShell } from '@/components/admin/AdminShell';
import { getOverview, requireStaff } from '@/lib/admin';

export const metadata: Metadata = {
  title: { default: '後台', template: '%s｜後台' },
  robots: { index: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const me = await requireStaff();
  const { pending } = await getOverview();
  return (
    <AdminShell me={me} pending={pending}>
      {children}
    </AdminShell>
  );
}
