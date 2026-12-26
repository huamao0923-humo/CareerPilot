import type { Metadata } from 'next';
import type { Me, MyProgress } from '@careerpilot/shared';
import { Container } from '@/components/blocks/Container';
import { PageHeader } from '@/components/blocks/PageHeader';
import { getForMember } from '@/lib/backend';
import { taipeiDate } from '@/lib/progress';
import { ProgressList } from './ProgressList';

export const metadata: Metadata = { title: '我的應徵紀錄', robots: { index: false } };

export default async function ProgressPage() {
  const [me, reports] = await Promise.all([
    getForMember<Me>('/me', '/progress'),
    getForMember<MyProgress[]>('/me/progress', '/progress'),
  ]);
  if (!me || !reports) throw new Error('讀不到應徵紀錄');

  return (
    <>
      <PageHeader
        scene="progress"
        label="應徵進度"
        title="我的應徵紀錄"
        description="記下投了哪家、等了幾天，有結果再更新。這一頁只有你自己看得到。"
      />
      <Container size="content" className="py-8 md:py-12">
        <ProgressList initial={reports} today={taipeiDate(new Date())} emailVerified={me.emailVerified} />
      </Container>
    </>
  );
}
