import type { Metadata } from 'next';
import { safeRedirectPath } from '@/lib/safe-redirect';
import RegisterForm from './RegisterForm';

export const metadata: Metadata = { title: '註冊' };

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string | string[] }>;
}) {
  return <RegisterForm from={safeRedirectPath([(await searchParams).from].flat()[0])} />;
}
