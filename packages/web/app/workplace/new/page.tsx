import type { Metadata } from 'next';
import type { CompanyDetail, Me, MyWorkplace } from '@careerpilot/shared';
import { Container } from '@/components/blocks/Container';
import { PageHeader } from '@/components/blocks/PageHeader';
import { getForMember, getForVisitor } from '@/lib/backend';
import { buildHref, idParam, type SearchParams } from '@/lib/search-params';
import { WorkplaceForm } from './WorkplaceForm';

export const metadata: Metadata = { title: '回報工作體驗', robots: { index: false } };

export default async function NewWorkplacePage({ searchParams }: { searchParams: SearchParams }) {
  const companyId = idParam((await searchParams).company);
  // 先確認登入仍有效，避免填完才發現要重新登入
  const returnTo = buildHref('/workplace/new', { company: companyId });
  const [me, mine, listed] = await Promise.all([
    getForMember<Me>('/me', returnTo),
    getForMember<MyWorkplace[]>('/me/workplace', returnTo),
    companyId ? getForVisitor<CompanyDetail>(`/companies/${companyId}`) : null,
  ]);
  if (!me || !mine) throw new Error('讀不到工作體驗需要的資料');
  // 自己新增、還在待審的公司沒有公開資料，從填過的回報裡找
  const company = listed ?? mine.find((report) => report.company.id === companyId)?.company ?? null;

  return (
    <>
      <PageHeader
        scene="share"
        title="回報工作體驗"
        description="點選就好，不用寫心得。單筆不會公開，也不打總分。"
      />
      <Container className="py-8">
        <div className="share-panel mx-auto max-w-3xl rounded-[var(--radius-lg)] border bg-card p-5 shadow-sm md:p-6">
          <WorkplaceForm
            key={company?.id}
            company={company && { id: company.id, name: company.name }}
            mine={mine}
            emailVerified={me.emailVerified}
          />
        </div>
      </Container>
    </>
  );
}
