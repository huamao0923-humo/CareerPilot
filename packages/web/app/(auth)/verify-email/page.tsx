import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthCard } from '@/components/blocks/AuthCard';
import { Button } from '@/components/ui/button';
import { VerifyEmailForm } from './VerifyEmailForm';

export const metadata: Metadata = { title: '驗證 Email' };

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const token = [(await searchParams).token].flat()[0];
  if (token) return <VerifyEmailForm token={token} />;
  return (
    <AuthCard title="連結不完整" description="網址缺少驗證資訊，請到帳號頁重寄一次驗證信。">
      <Button asChild className="w-full">
        <Link href="/profile">前往我的帳號</Link>
      </Button>
    </AuthCard>
  );
}
