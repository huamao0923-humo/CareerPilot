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
import { ApiRequestError, readableError } from '@/lib/api-error';

export default function ResetPasswordForm({ token }: { token: string }) {
  const [error, setError] = useState('');
  const [linkInvalid, setLinkInvalid] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get('password'));
    if (password !== form.get('confirm')) {
      setError('兩次輸入的密碼不一致');
      return;
    }
    setError('');
    setLinkInvalid(false);
    setLoading(true);
    try {
      await api.resetPassword({ token, password });
      window.location.assign('/login?reset=1');
    } catch (cause) {
      setError(readableError(cause));
      setLinkInvalid(cause instanceof ApiRequestError && cause.status === 400);
      setLoading(false);
    }
  };

  return (
    <AuthCard title="重設密碼" description="更新後，所有裝置都需要重新登入。">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="password">新密碼</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            aria-describedby="password-hint"
            required
          />
          <p id="password-hint" className="text-xs text-muted-foreground">
            8 到 72 個英文、數字或符號。
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirm">再輸入一次</Label>
          <Input id="confirm" name="confirm" type="password" autoComplete="new-password" required />
        </div>
        <FormError message={error} />
        {linkInvalid && (
          <Link href="/forgot-password" className="block text-sm font-semibold text-primary underline underline-offset-4">
            重新申請重設連結
          </Link>
        )}
        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Loader2 className="animate-spin" />} 更新密碼
        </Button>
      </form>
    </AuthCard>
  );
}
