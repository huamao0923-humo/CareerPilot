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

interface LoginFormProps {
  from: string;
  notice?: string;
  socialError?: string;
  social: React.ReactNode;
}

export default function LoginForm({ from, notice, socialError = '', social }: LoginFormProps) {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError('');
    setLoading(true);
    try {
      await api.login({ email: String(form.get('email')), password: String(form.get('password')) });
      // 整頁載入，讓伺服器端內容以登入後的身分重新產生
      window.location.assign(from);
    } catch (cause) {
      setError(readableError(cause));
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="登入"
      description={
        from.startsWith('/verify-email')
          ? '請登入要驗證 Email 的帳號，登入後按一下按鈕就完成。'
          : from.startsWith('/share')
          ? '分享經驗前請先登入或註冊。公開內容不會顯示你的暱稱與 Email。'
          : from.startsWith('/workplace')
          ? '回報工作體驗前請先登入或註冊。單筆回報不會公開，只併入統計。'
          : from.startsWith('/progress') && '登入或註冊後，即可查看你的私人應徵紀錄。'
      }
      footer={
        <>
          <p>還沒有帳號？</p>
          <Button asChild variant="outline" className="mt-3 w-full text-foreground">
            <Link href={`/register?from=${encodeURIComponent(from)}`}>註冊</Link>
          </Button>
        </>
      }
    >
      {notice && (
        <p role="status" className="mb-5 rounded-[var(--radius)] bg-success-soft p-3 text-sm font-medium text-success">
          {notice}
        </p>
      )}
      <div className={socialError && 'mb-5'}>
        <FormError message={socialError} />
      </div>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">密碼</Label>
            <Link
              href="/forgot-password"
              className="text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              忘記密碼？
            </Link>
          </div>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </div>
        <FormError message={error} />
        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Loader2 className="animate-spin" />} 使用 Email 登入
        </Button>
      </form>
      {social}
    </AuthCard>
  );
}
