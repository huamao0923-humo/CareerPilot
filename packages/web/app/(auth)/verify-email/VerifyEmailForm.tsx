'use client';

import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { AuthCard } from '@/components/blocks/AuthCard';
import { FormError } from '@/components/blocks/FormError';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { ApiRequestError, readableError } from '@/lib/api-error';

/** 按下按鈕才驗證：信箱的連結掃描會先打開網址，自動驗證會把連結用掉。 */
export function VerifyEmailForm({ token, email }: { token: string; email: string }) {
  const [error, setError] = useState('');
  const [linkInvalid, setLinkInvalid] = useState(false);
  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);
  const notice = useRef<HTMLParagraphElement>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setLinkInvalid(false);
    setLoading(true);
    try {
      await api.verifyEmail(token);
      // 按下的按鈕會隨之消失，先更新畫面再把焦點移到結果
      flushSync(() => setVerified(true));
      notice.current?.focus();
    } catch (cause) {
      setError(readableError(cause));
      setLinkInvalid(cause instanceof ApiRequestError && cause.status === 400);
    }
    setLoading(false);
  };

  return (
    <AuthCard title="驗證 Email" description={`確認 ${email} 是你的信箱。驗證後，你同意計入統計的進度回報才會送審核。`}>
      {verified ? (
        <div className="space-y-5">
          <p
            ref={notice}
            role="status"
            tabIndex={-1}
            className="rounded-[var(--radius)] bg-success-soft p-3 text-sm font-medium text-success"
          >
            Email 已驗證。
          </p>
          <Button asChild className="w-full">
            <Link href="/progress">看我的應徵紀錄</Link>
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <FormError message={error} />
          {linkInvalid && (
            <p className="text-sm leading-relaxed text-muted-foreground">
              <Link href="/profile" className="font-semibold text-primary underline underline-offset-4">
                到帳號頁重寄驗證信
              </Link>
              。如果要驗證的是另一個帳號，請先登出，再重新打開信中的連結。
            </p>
          )}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Loader2 className="animate-spin" />} 驗證我的 Email
          </Button>
        </form>
      )}
    </AuthCard>
  );
}
