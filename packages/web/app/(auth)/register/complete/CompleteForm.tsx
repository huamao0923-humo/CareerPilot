'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { AuthCard } from '@/components/blocks/AuthCard';
import { FormError } from '@/components/blocks/FormError';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { api } from '@/lib/api';
import { readableError } from '@/lib/api-error';
import { findFormError } from '@/lib/form';

export function CompleteForm({ providerName, from }: { providerName: string; from: string }) {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const invalid = findFormError(event.currentTarget, { email: '請填寫正確的 Email' });
    if (invalid) {
      setError(invalid);
      return;
    }
    const email = String(new FormData(event.currentTarget).get('email'));
    setError('');
    setLoading(true);
    try {
      await api.completeSignup(email);
      window.location.assign(from);
    } catch (cause) {
      setError(readableError(cause));
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="還差一步：填寫 Email"
      description={`${providerName} 沒有提供你的 Email。填好後就能登入，之後不用再填。`}
      footer={
        <>
          已經用 Email 註冊過？{' '}
          <Link
            href={`/login?from=${encodeURIComponent('/profile')}`}
            className="font-semibold text-primary underline underline-offset-4"
          >
            先登入再連結 {providerName}
          </Link>
        </>
      }
    >
      <form noValidate onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" aria-describedby="email-hint" required />
          <p id="email-hint" className="text-xs text-muted-foreground">
            只用來登入、驗證、重設密碼和投稿相關通知，不會公開。
          </p>
        </div>
        <FormError message={error} />
        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Loader2 className="animate-spin" />} 完成註冊
        </Button>
      </form>
    </AuthCard>
  );
}
