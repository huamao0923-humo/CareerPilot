'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { AlertCircle, ArrowLeft, Loader2 } from 'lucide-react';
import { AuthCard } from '@/components/blocks/AuthCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

function ResetForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token') ?? '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      setError('兩次輸入的密碼不一致');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPass: password }),
      });
      if (!res.ok) {
        let data: { message?: string } = {};
        try {
          data = await res.json();
        } catch {
          /* ignore */
        }
        throw new Error(data.message ?? '重設失敗');
      }
      router.push('/login?reset=1');
    } catch (err) {
      setError(err instanceof Error ? err.message : '重設失敗，連結可能已過期');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="flex items-start gap-2 rounded-[var(--radius)] border border-destructive/30 bg-destructive/5 p-3 text-sm font-medium text-destructive">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {error}
        </div>
      )}
      <div className="space-y-1.5">
        <Label htmlFor="newPassword">新密碼</Label>
        <Input
          id="newPassword"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="至少 6 位數"
          required
          minLength={6}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="confirmPassword">確認新密碼</Label>
        <Input
          id="confirmPassword"
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          placeholder="再輸入一次"
          required
        />
      </div>
      <Button
        type="submit"
        variant="gradient"
        size="lg"
        className="w-full"
        disabled={loading || !token}
      >
        {loading ? (
          <>
            <Loader2 className="size-4 animate-spin" /> 更新中...
          </>
        ) : (
          '確認更新密碼'
        )}
      </Button>
    </form>
  );
}

export default function ResetPasswordForm() {
  return (
    <AuthCard
      title="重設密碼"
      description="請輸入您的新密碼，並再次確認。"
      footer={
        <Link
          href="/login"
          className="inline-flex items-center gap-1 font-bold text-primary hover:underline"
        >
          <ArrowLeft className="size-3.5" /> 返回登入
        </Link>
      }
    >
      <Suspense>
        <ResetForm />
      </Suspense>
    </AuthCard>
  );
}
