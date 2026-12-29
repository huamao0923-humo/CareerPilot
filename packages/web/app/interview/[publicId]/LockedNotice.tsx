'use client';

import Link from 'next/link';
import { Lock } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/format';
import { RECORDS_HREF } from '@/lib/profile';

export function LockedNotice({ publicId, questionCount }: { publicId: string; questionCount: number }) {
  const { user } = useAuth();
  return (
    <section
      aria-labelledby="locked-title"
      className="mt-6 rounded-[var(--radius-lg)] border border-primary/30 bg-accent p-5 md:p-6"
    >
      <h2 id="locked-title" className="flex items-center gap-2 font-bold">
        <Lock aria-hidden className="size-4 text-primary" /> 未解鎖時只顯示流程的前 60 個字
      </h2>
      <p className="mt-2 leading-relaxed">
        {questionCount > 0
          ? `解鎖後可以看完整內容，包含 ${questionCount} 題考題。`
          : '解鎖後可以看完整內容。這篇沒有附考題。'}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        分享你自己的一篇面試或薪資，通過人工審核後，全部面試心得開放 14
        天；期限內再通過一篇，會再延長 14 天。不用付費，但審核需要時間，送出後不會馬上解鎖。
      </p>
      {user?.accessUntil && (
        <p className="mt-2 text-sm font-medium">你上次的閱讀期限是 {formatDate(user.accessUntil)}。</p>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
        <Button asChild>
          <Link href="/share?from=interview">分享我的經驗</Link>
        </Button>
        {user === null && (
          <Link
            href={`/login?from=/interview/${publicId}`}
            className="text-sm font-semibold text-primary underline underline-offset-4"
          >
            已經解鎖過？登入
          </Link>
        )}
        {user && (
          <Link href={RECORDS_HREF} className="text-sm font-semibold text-primary underline underline-offset-4">
            查看我的投稿狀態
          </Link>
        )}
      </div>
    </section>
  );
}
