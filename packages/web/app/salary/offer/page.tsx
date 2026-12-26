import type { Metadata } from 'next';
import { connection } from 'next/server';
import type { RoleItem } from '@careerpilot/shared';
import { Container } from '@/components/blocks/Container';
import { PageHeader } from '@/components/blocks/PageHeader';
import { OfferComparison } from '@/components/salary/OfferComparison';
import { getPublic } from '@/lib/backend';

export const metadata: Metadata = {
  title: 'Offer 比較：換算保障年薪與總年薪',
  description: '輸入底薪、年終、獎金與股票，把最多三個 Offer 換算成同一種年薪。免登入，輸入的金額不會上傳。',
};

export default async function OfferPage() {
  await connection(); // 建置時後端不一定在線，所以不預先產生
  // 職務清單只供選用的對照功能，讀不到時計算工具仍要能用
  const roles = await getPublic<RoleItem[]>('/roles').catch((error: unknown) => {
    console.error(error);
    return null;
  });

  return (
    <>
      <PageHeader
        scene="offer"
        hall="salary"
        title="Offer 比較"
        description="比較最多三份工作的保障年薪與總年薪。金額只在瀏覽器內計算，重新整理後就會清空。"
      />
      <Container className="py-8 md:py-12">
        <OfferComparison roles={roles} />
      </Container>
    </>
  );
}
