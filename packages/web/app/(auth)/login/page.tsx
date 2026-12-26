import type { Metadata } from 'next';
import { safeRedirectPath } from '@/lib/safe-redirect';
import LoginForm from './LoginForm';

export const metadata: Metadata = { title: '登入' };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string | string[]; reset?: string }>;
}) {
  const { from, reset } = await searchParams;
  return (
    <LoginForm
      from={safeRedirectPath([from].flat()[0])}
      notice={reset ? '密碼已更新，請用新密碼登入。' : undefined}
    />
  );
}
