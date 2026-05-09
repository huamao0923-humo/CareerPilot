'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, Loader2, Sparkles, Lightbulb } from 'lucide-react';
import { AuthCard } from '@/components/blocks/AuthCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function RegisterForm() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    nickname: '',
    jobTitle: '',
    yearsOfExperience: '',
    currentJobTenure: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          yearsOfExperience: Number(formData.yearsOfExperience) || 0,
          currentJobTenure: Number(formData.currentJobTenure) || 0,
        }),
      });
      let data: { message?: string } = {};
      try {
        data = await res.json();
      } catch {
        /* ignore */
      }
      if (!res.ok) throw new Error(data.message ?? '註冊失敗，請稍後再試');
      router.push('/login?registered=1');
    } catch (err) {
      setError(err instanceof Error ? err.message : '註冊失敗，請稍後再試');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title={
        <>
          <Sparkles className="mr-2 inline size-6 text-primary" /> 建立新帳號
        </>
      }
      description="加入全台最大的職人社群，分享經驗、累積貢獻值"
      footer={
        <>
          已經有帳號了？{' '}
          <Link href="/login" className="font-bold text-primary hover:underline">
            前往登入
          </Link>
        </>
      }
    >
      {error && (
        <div className="mb-5 flex items-start gap-2 rounded-[var(--radius)] border border-destructive/30 bg-destructive/5 p-3 text-sm font-medium text-destructive">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email（帳號）</Label>
          <Input
            id="email"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="name@example.com"
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">密碼</Label>
          <Input
            id="password"
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="至少 6 位數密碼"
            required
            minLength={6}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="nickname">暱稱</Label>
          <Input
            id="nickname"
            type="text"
            name="nickname"
            value={formData.nickname}
            onChange={handleChange}
            placeholder="您在平台上的顯示名稱"
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="jobTitle">
            現職職稱{' '}
            <span className="font-medium text-muted-foreground">（選填）</span>
          </Label>
          <Input
            id="jobTitle"
            type="text"
            name="jobTitle"
            value={formData.jobTitle}
            onChange={handleChange}
            placeholder="例如：前端工程師"
          />
        </div>

        <div className="rounded-[var(--radius-md)] border border-primary/20 bg-primary/5 p-4">
          <p className="mb-3 text-sm font-bold text-foreground">年資資訊</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor="yearsOfExperience" className="text-xs">總年資</Label>
              <Input
                id="yearsOfExperience"
                type="number"
                step="0.1"
                min="0"
                name="yearsOfExperience"
                value={formData.yearsOfExperience}
                onChange={handleChange}
                placeholder="如: 3.5"
                className="h-10"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="currentJobTenure" className="text-xs">現職年資</Label>
              <Input
                id="currentJobTenure"
                type="number"
                step="0.1"
                min="0"
                name="currentJobTenure"
                value={formData.currentJobTenure}
                onChange={handleChange}
                placeholder="如: 1.2"
                className="h-10"
              />
            </div>
          </div>
          <p className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary/80">
            <Lightbulb className="size-3" /> 未滿一年請填小數，例如：半年 = 0.5
          </p>
        </div>

        <Button type="submit" variant="gradient" size="lg" className="w-full" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="size-4 animate-spin" /> 註冊中...
            </>
          ) : (
            '免費註冊'
          )}
        </Button>
      </form>
    </AuthCard>
  );
}
