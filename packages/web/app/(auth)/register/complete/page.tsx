import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { PROVIDER_NAMES, type PendingSignup } from '@/lib/oauth';
import { readJsonCookie, SIGNUP_COOKIE } from '@/lib/session';
import { safeRedirectPath } from '@/lib/safe-redirect';
import { CompleteForm } from './CompleteForm';

export const metadata: Metadata = { title: '填寫 Email' };

export default async function CompleteSignupPage() {
  const pending = readJsonCookie<PendingSignup>((await cookies()).get(SIGNUP_COOKIE)?.value);
  if (!pending) redirect('/login?oauth=expired');
  return <CompleteForm providerName={PROVIDER_NAMES[pending.provider]} from={safeRedirectPath(pending.from)} />;
}
