import type { Metadata } from 'next';
import type { CompanyDetail, Me, Overview, RoleItem } from '@careerpilot/shared';
import { Container } from '@/components/blocks/Container';
import { PageHeader } from '@/components/blocks/PageHeader';
import { getForMember, getForVisitor, getPublic } from '@/lib/backend';
import { openAccessUntil } from '@/lib/open-access';
import { buildHref, choiceParam, idParam, textParam, type SearchParams } from '@/lib/search-params';
import { ShareForm } from './ShareForm';

export const metadata: Metadata = {
  title: '分享經驗',
  description: '登入後可分享面試經驗或薪資，投稿經人工審核後才公開。',
};

export default async function SharePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const from = choiceParam(params.from, ['interview', 'salary']);
  const companyId = idParam(params.company);
  const roleParam = textParam(params.role);
  // 先確認登入仍有效，避免填完整份表單才發現要重新登入；登入後要帶著公司與職務回來
  const [me, roles, overview, company] = await Promise.all([
    getForMember<Me>('/me', buildHref('/share', { from, company: companyId, role: roleParam })),
    getPublic<RoleItem[]>('/roles'),
    getPublic<Overview>('/stats/overview'),
    companyId ? getForVisitor<CompanyDetail>(`/companies/${companyId}`) : null,
  ]);
  if (!me || !roles || !overview) throw new Error('讀不到投稿表單需要的資料');
  const role = roles.find(({ slug }) => slug === roleParam);

  return (
    <div data-hall={from}>
      <PageHeader
        scene="share"
        hall={from}
        title="分享你的經驗"
        description={
          openAccessUntil(overview)
            ? '填面試、薪資，或兩個都填。人工審核後才公開；通過後，你的全文閱讀期限會比目前公告的免費期多 14 天。'
            : '填面試、薪資，或兩個都填。人工審核後才公開；通過後，你可以閱讀全部面試心得 14 天。'
        }
      />
      <Container className="py-8">
        <div className="share-panel mx-auto max-w-3xl">
          <ShareForm
            key={`${from}/${company?.id}/${role?.slug}`}
            roles={roles}
            from={from}
            companyId={company?.id}
            companyName={company?.name}
            roleSlug={role?.slug}
            userId={me.id}
          />
        </div>
      </Container>
    </div>
  );
}
