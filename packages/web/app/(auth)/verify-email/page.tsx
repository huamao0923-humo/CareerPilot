import type { Metadata } from 'next';
import Link from 'next/link';
import type { Me } from '@careerpilot/shared';
import { AuthCard } from '@/components/blocks/AuthCard';
import { Button } from '@/components/ui/button';
import { getForMember } from '@/lib/backend';
import { buildHref } from '@/lib/search-params';
import { VerifyEmailForm } from './VerifyEmailForm';

export const metadata: Metadata = { title: '驗證 Email' };

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const token = [(await searchParams).token].flat()[0];
  if (token) {
    const me = await getForMember<Me>('/me', buildHref('/verify-email', { token }));
    if (!me) throw new Error('讀不到帳號資料');
    if (!me.emailVerified) return <VerifyEmailForm token={token} email={me.email} />;
    return (
      <AuthCard
        title="目前登入的帳號已完成驗證"
        description={`你登入的是 ${me.email}。如果要驗證的是另一個帳號，請先登出，再重新打開信中的連結。`}
      >
        <Button asChild className="w-full">
          <Link href="/profile">前往我的帳號</Link>
        </Button>
      </AuthCard>
    );
  }
  return (
    <AuthCard title="連結不完整" description="網址缺少驗證資訊，請到帳號頁重寄一次驗證信。">
      <Button asChild className="w-full">
        <Link href="/profile">前往我的帳號</Link>
      </Button>
    </AuthCard>
  );
}
