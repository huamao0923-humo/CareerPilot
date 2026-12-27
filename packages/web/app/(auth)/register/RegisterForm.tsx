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

const linkClass = 'font-semibold text-primary underline underline-offset-4';

export default function RegisterForm({ from, social }: { from: string; social: React.ReactNode }) {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const invalid = findFormError(event.currentTarget, {
      email: '請填寫正確的 Email',
      nickname: '暱稱請填 2 到 20 個字',
      password: '密碼至少要 8 個字元',
    });
    if (invalid) {
      setError(invalid);
      return;
    }
    const form = new FormData(event.currentTarget);
    setError('');
    setLoading(true);
    try {
      await api.signup({
        email: String(form.get('email')),
        password: String(form.get('password')),
        nickname: String(form.get('nickname')).trim(),
      });
      window.location.assign(from);
    } catch (cause) {
      setError(readableError(cause));
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="建立帳號"
      description="註冊後就能記錄應徵進度、分享面試經驗與薪資。"
      footer={
        <>
          已經有帳號？{' '}
          <Link href={`/login?from=${encodeURIComponent(from)}`} className={linkClass}>
            登入
          </Link>
        </>
      }
    >
      <form noValidate onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            aria-describedby="email-hint"
            required
          />
          <p id="email-hint" className="text-xs text-muted-foreground">
            只用來登入、驗證、重設密碼和投稿相關通知，不會公開。
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="nickname">暱稱</Label>
          <Input
            id="nickname"
            name="nickname"
            autoComplete="nickname"
            minLength={2}
            maxLength={20}
            aria-describedby="nickname-hint"
            required
          />
          <p id="nickname-hint" className="text-xs text-muted-foreground">
            2–20 個字，只有你自己看得到，不會出現在投稿上。
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">密碼</Label>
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
        <FormError message={error} />
        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Loader2 className="animate-spin" />} 使用 Email 註冊
        </Button>
        <p className="text-xs leading-relaxed text-muted-foreground">
          建立帳號即表示你同意
          <Link href="/terms" className="underline underline-offset-2">
            服務條款
          </Link>
          與
          <Link href="/privacy" className="underline underline-offset-2">
            隱私權政策
          </Link>
          。
        </p>
      </form>
      {social}
    </AuthCard>
  );
}
