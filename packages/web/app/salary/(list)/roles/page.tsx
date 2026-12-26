import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { BriefcaseBusiness } from 'lucide-react';
import type { RoleItem } from '@careerpilot/shared';
import { Container } from '@/components/blocks/Container';
import { EmptyState } from '@/components/blocks/EmptyState';
import { OfficialSourceNote } from '@/components/blocks/OfficialDataCard';
import { PageHeader } from '@/components/blocks/PageHeader';
import { RoleSearchBox } from '@/components/role/RoleSearchBox';
import { getPublic } from '@/lib/backend';
import { withoutOther } from '@/lib/roles';

export const metadata: Metadata = {
  title: '依職務查薪資',
  description: '各職務在勞動部調查中的各行業平均月薪，以及網友投稿人數。',
};

export default async function RolesPage() {
  await connection(); // 建置時後端不一定在線，所以不預先產生
  const all = await getPublic<RoleItem[]>('/roles');
  if (!all) throw new Error('讀不到職務清單');
  const roles = withoutOther(all);

  const byCategory = new Map<string, RoleItem[]>();
  for (const role of roles) {
    byCategory.set(role.category, [...(byCategory.get(role.category) ?? []), role]);
  }
  const years = [...new Set(roles.flatMap((role) => role.officialMonthlyRange?.year ?? []))];

  return (
    <>
      <PageHeader
        hall="salary"
        title="依職務查薪資"
        description="金額是勞動部調查的各行業平均月薪，從最低到最高的行業；包含每月固定領到的津貼與獎金，不含加班費與年終。點進職務可看各行業明細與網友統計。"
      >
        <RoleSearchBox roles={roles} />
        <div className="mt-3 space-y-1">
          {years.map((year) => (
            <OfficialSourceNote key={year} year={year} sources={['MOL']} />
          ))}
        </div>
      </PageHeader>

      <Container className="py-8 md:py-12">
        {roles.length === 0 && <EmptyState icon={<BriefcaseBusiness />} title="目前沒有職務資料" />}
        <div className="space-y-10">
          {[...byCategory].map(([category, items]) => (
            <section key={category}>
              <h2 className="text-lg font-bold tracking-tight">{category}</h2>
              <ul className="mt-3 grid border-t sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-3">
                {items.map((role) => (
                  <li key={role.slug} className="border-b">
                    <Link href={`/salary/roles/${role.slug}`} className="group block py-3.5">
                      <span className="font-semibold underline-offset-4 group-hover:underline">{role.name}</span>
                      <span className="mt-1 block text-sm tabular-nums text-muted-foreground">
                        {role.officialMonthlyRange
                          ? `各行業平均 ${formatRange(role.officialMonthlyRange)}`
                          : '勞動部沒有相符的職類'}
                      </span>
                      {role.salaryContributors !== null && (
                        <span className="mt-0.5 block text-sm tabular-nums text-muted-foreground">
                          {role.salaryContributors} 位網友分享薪資
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </Container>
    </>
  );
}

function formatRange({ min, max }: { min: number; max: number }): string {
  const [low, high] = [min, max].map((amount) => amount.toLocaleString('zh-TW'));
  return min === max ? `${low} 元` : `${low}–${high} 元`;
}
