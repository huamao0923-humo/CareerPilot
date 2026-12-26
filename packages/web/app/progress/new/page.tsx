import type { Metadata } from 'next';
import type { CompanyDetail, Me, RoleItem } from '@careerpilot/shared';
import { Container } from '@/components/blocks/Container';
import { PageHeader } from '@/components/blocks/PageHeader';
import { getForMember, getForVisitor, getPublic } from '@/lib/backend';
import { taipeiDate } from '@/lib/progress';
import { buildHref, idParam, textParam, type SearchParams } from '@/lib/search-params';
import { NewProgress } from './NewProgress';

export const metadata: Metadata = { title: '回報我的進度', robots: { index: false } };

export default async function NewProgressPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const companyId = idParam(params.company);
  const roleParam = textParam(params.role);
  // 先確認登入仍有效，避免填完才發現要重新登入；登入後要帶著公司與職務回來
  const [me, roles, company] = await Promise.all([
    getForMember<Me>('/me', buildHref('/progress/new', { company: companyId, role: roleParam })),
    getPublic<RoleItem[]>('/roles'),
    companyId ? getForVisitor<CompanyDetail>(`/companies/${companyId}`) : null,
  ]);
  if (!me || !roles) throw new Error('讀不到進度回報需要的資料');
  const role = roles.find(({ slug }) => slug === roleParam);

  return (
    <>
      <PageHeader
        scene="progress"
        label="應徵進度"
        title="回報我的進度"
        description="點選就好，不用寫心得。一筆記一關，單筆紀錄不會公開。"
      />
      <Container className="py-8">
        <div className="share-panel mx-auto max-w-3xl rounded-[var(--radius-lg)] border bg-card p-5 shadow-sm md:p-6">
          <NewProgress
            key={`${company?.id}/${role?.slug}`}
            company={company && { id: company.id, name: company.name }}
            roleSlug={role?.slug ?? null}
            roles={roles}
            today={taipeiDate(new Date())}
            emailVerified={me.emailVerified}
          />
        </div>
      </Container>
    </>
  );
}
