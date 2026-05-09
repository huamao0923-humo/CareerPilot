'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AlertCircle, MailCheck, Loader2, ArrowLeft } from 'lucide-react';
import { AuthCard } from '@/components/blocks/AuthCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) {
        let data: { message?: string } = {};
        try {
          data = await res.json();
        } catch {
          /* ignore */
        }
        throw new Error(data.message ?? '發送失敗');
      }
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : '發送失敗，請稍後再試');
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <AuthCard
        title="信件已寄出"
        description="請檢查您的 Email 信箱，並依照信件中的連結重設密碼。"
        footer={
          <Link
            href="/login"
            className="inline-flex items-center gap-1 font-bold text-primary hover:underline"
          >
            <ArrowLeft className="size-3.5" /> 返回登入
          </Link>
        }
      >
        <div className="flex flex-col items-center gap-2 py-6 text-center">
          <div className="flex size-16 items-center justify-center rounded-full bg-emerald-brand/10 text-emerald-brand">
            <MailCheck className="size-8" />
          </div>
          <p className="text-sm text-muted-foreground">沒收到信？檢查垃圾郵件夾或稍候再試。</p>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="忘記密碼"
      description="輸入您的帳號 Email，我們將發送密碼重設連結。"
      footer={
        <Link
          href="/login"
          className="inline-flex items-center gap-1 font-bold text-primary hover:underline"
        >
          <ArrowLeft className="size-3.5" /> 返回登入
        </Link>
      }
    >
      {error && (
        <div className="mb-5 flex items-start gap-2 rounded-[var(--radius)] border border-destructive/30 bg-destructive/5 p-3 text-sm font-medium text-destructive">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email 信箱</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            required
          />
        </div>
        <Button type="submit" variant="gradient" size="lg" className="w-full" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="size-4 animate-spin" /> 發送中...
            </>
          ) : (
            '發送重設信'
          )}
        </Button>
      </form>
    </AuthCard>
  );
}
