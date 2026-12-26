'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import type { Me } from '@careerpilot/shared';
import { FormError } from '@/components/blocks/FormError';
import { useAuth } from '@/components/providers/AuthProvider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { api } from '@/lib/api';
import { readableError } from '@/lib/api-error';
import { ResendVerification } from './ResendVerification';

export function AccountSettings({ user }: { user: Me }) {
  return (
    <section>
      <h2 className="text-xl font-bold tracking-tight md:text-2xl">帳號</h2>
      <div className="mt-5 divide-y rounded-[var(--radius-lg)] border bg-card">
        <div className="space-y-3 p-5 text-sm">
          <div>
            <p className="flex flex-wrap items-center gap-2 font-semibold">
              Email
              <Badge variant={user.emailVerified ? 'success' : 'warning'}>
                {user.emailVerified ? '已驗證' : '尚未驗證'}
              </Badge>
            </p>
            <p className="mt-1 break-all text-muted-foreground">{user.email}</p>
          </div>
          {!user.emailVerified && (
            <>
              <p className="leading-relaxed text-muted-foreground">
                驗證前仍可使用所有功能，只是你同意計入統計的進度回報不會計入。
              </p>
              <ResendVerification />
            </>
          )}
        </div>
        <NicknameForm nickname={user.nickname} />
        <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm">
            <p className="font-semibold">刪除帳號</p>
            <p className="mt-1 text-muted-foreground">帳號、投稿、問答和應徵紀錄都會刪除，無法復原。</p>
          </div>
          <DeleteAccount />
        </div>
      </div>
    </section>
  );
}

function NicknameForm({ nickname }: { nickname: string }) {
  const { setUser } = useAuth();
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = String(new FormData(event.currentTarget).get('nickname')).trim();
    setError('');
    setSaving(true);
    try {
      setUser(await api.updateMe(next));
      toast.success('已更新暱稱');
    } catch (cause) {
      setError(readableError(cause));
    }
    setSaving(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 p-5">
      <Label htmlFor="nickname">暱稱</Label>
      <div className="flex gap-2">
        <Input
          id="nickname"
          name="nickname"
          defaultValue={nickname}
          autoComplete="nickname"
          minLength={2}
          maxLength={20}
          required
          aria-describedby="nickname-hint"
          className="min-w-0 max-w-xs"
        />
        <Button type="submit" variant="outline" disabled={saving}>
          {saving && <Loader2 className="animate-spin" />} 儲存
        </Button>
      </div>
      <p id="nickname-hint" className="text-xs text-muted-foreground">
        2–20 個字，只有你自己看得到，不會出現在投稿上。
      </p>
      <FormError message={error} />
    </form>
  );
}

function DeleteAccount() {
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const password = String(new FormData(event.currentTarget).get('password'));
    setError('');
    setDeleting(true);
    try {
      await api.deleteMe(password);
      // 整頁重新載入，清掉登入期間快取在瀏覽器的內容
      window.location.assign('/');
    } catch (cause) {
      setError(readableError(cause));
      setDeleting(false);
    }
  };

  return (
    <Dialog onOpenChange={() => setError('')}>
      <DialogTrigger asChild>
        <Button variant="outline" className="text-destructive">
          刪除帳號
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>刪除帳號？</DialogTitle>
          <DialogDescription>
            你的帳號、投稿、問答和應徵紀錄都會立即刪除，包括已經公開的內容；你的提問底下別人的回答也會一起刪除。刪除後無法復原，請輸入密碼確認。
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="delete-password">密碼</Label>
            <Input
              id="delete-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </div>
          <FormError message={error} />
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                取消
              </Button>
            </DialogClose>
            <Button type="submit" variant="destructive" disabled={deleting}>
              {deleting && <Loader2 className="animate-spin" />} 永久刪除帳號
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
