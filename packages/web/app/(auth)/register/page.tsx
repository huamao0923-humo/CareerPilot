import type { Metadata } from 'next';
import { SocialLogin } from '@/components/blocks/SocialLogin';
import { safeRedirectPath } from '@/lib/safe-redirect';
import RegisterForm from './RegisterForm';

export const metadata: Metadata = { title: '註冊' };

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string | string[] }>;
}) {
  const from = safeRedirectPath([(await searchParams).from].flat()[0]);
  return <RegisterForm from={from} social={<SocialLogin from={from} />} />;
}
