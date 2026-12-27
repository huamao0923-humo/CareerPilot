import type { Metadata } from 'next';
import { SocialLogin } from '@/components/blocks/SocialLogin';
import { oauthErrorMessage } from '@/lib/oauth';
import { safeRedirectPath } from '@/lib/safe-redirect';
import LoginForm from './LoginForm';

export const metadata: Metadata = { title: '登入' };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string | string[]; reset?: string; oauth?: string | string[] }>;
}) {
  const { from, reset, oauth } = await searchParams;
  const target = safeRedirectPath([from].flat()[0]);
  return (
    <LoginForm
      from={target}
      notice={reset ? '密碼已更新，請用新密碼登入。' : undefined}
      socialError={oauthErrorMessage([oauth].flat()[0])}
      social={<SocialLogin from={target} />}
    />
  );
}
