import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthCard } from '@/components/blocks/AuthCard';
import { Button } from '@/components/ui/button';
import ResetPasswordForm from './ResetPasswordForm';

export const metadata: Metadata = { title: '重設密碼' };

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const token = [(await searchParams).token].flat()[0];
  if (token) return <ResetPasswordForm token={token} />;
  return (
    <AuthCard title="連結不完整" description="網址缺少重設資訊，請重新申請一次。">
      <Button asChild className="w-full">
        <Link href="/forgot-password">重新申請</Link>
      </Button>
    </AuthCard>
  );
}
