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

const backToLogin = (
  <Link href="/login" className="font-semibold text-primary underline underline-offset-4">
    回到登入
  </Link>
);

export default function ForgotPasswordForm() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get('email'));
    setError('');
    setLoading(true);
    try {
      await api.forgotPassword(email);
      setSent(true);
    } catch (cause) {
      setError(readableError(cause));
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <AuthCard title="請查看信箱" footer={backToLogin}>
        <p role="status" className="text-sm leading-relaxed text-muted-foreground">
          如果這個 Email 註冊過，你會收到一封重設密碼的信。幾分鐘內沒收到，請先看看垃圾信件匣。
        </p>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="忘記密碼" description="輸入註冊時的 Email，用信中的連結重設密碼。" footer={backToLogin}>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required />
        </div>
        <FormError message={error} />
        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Loader2 className="animate-spin" />} 寄送重設連結
        </Button>
      </form>
    </AuthCard>
  );
}
