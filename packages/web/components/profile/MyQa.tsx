'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2, MessagesSquare, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import type { MyQaPost } from '@careerpilot/shared';
import { EmptyState } from '@/components/blocks/EmptyState';
import { FormError } from '@/components/blocks/FormError';
import { SubmissionStatusBadge } from '@/components/submission/SubmissionStatusBadge';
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
import { api } from '@/lib/api';
import { readableError } from '@/lib/api-error';
import { formatDate, formatYearsBand } from '@/lib/format';
import { QA_KIND_LABEL } from '@/lib/qa';

export function MyQa({ posts }: { posts: MyQaPost[] }) {
  const router = useRouter();
  const heading = useRef<HTMLHeadingElement>(null);
  const focusHeading = useRef(false);
  const [refreshing, startRefresh] = useTransition();

  // 刪提問時，自己在底下的回答也會一起刪除，所以重新讀取整份清單
  const handleDeleted = () => {
    toast.success('已刪除');
    focusHeading.current = true;
    startRefresh(() => router.refresh());
  };

  // 新清單到了才移動焦點；按下的按鈕這時已經不在
  useEffect(() => {
    if (!focusHeading.current) return;
    focusHeading.current = false;
    heading.current?.focus();
  }, [posts]);

  return (
    <section id="qa">
      <h2 ref={heading} tabIndex={-1} className="text-xl font-bold tracking-tight md:text-2xl">
        我的問答 <span className="tabular-nums">{posts.length}</span> 則
      </h2>
      <p className="mt-1.5 mb-5 text-sm leading-relaxed text-muted-foreground">
        已公開的回答，如果它的題目後來下架或改寫，也會跟著不公開。
      </p>
      {posts.length === 0 ? (
        <EmptyState
          icon={<MessagesSquare />}
          title="還沒有提問或回答"
          description="在職稱的面試準備頁可以回答練習題，或問其他網友。"
          action={
            <Button asChild variant="outline">
              <Link href="/interview/roles">選一個職稱</Link>
            </Button>
          }
        />
      ) : (
        <ul className="space-y-4" aria-busy={refreshing}>
          {posts.map((post) => (
            <li key={post.id} className="rounded-[var(--radius-lg)] border bg-card p-5">
              <div className="flex flex-wrap items-center gap-1.5">
                <SubmissionStatusBadge status={post.status} />
                <Badge variant="outline">{QA_KIND_LABEL[post.kind]}</Badge>
              </div>
              {post.question && (
                <p className="mt-3 text-sm leading-relaxed break-words text-muted-foreground">
                  題目：{post.question}
                </p>
              )}
              <p className="mt-3 leading-relaxed font-semibold break-words whitespace-pre-line">{post.body}</p>
              <p className="mt-2 text-sm text-muted-foreground">
                <Link
                  href={`/interview/roles/${post.role.slug}`}
                  className="font-semibold text-primary underline-offset-4 hover:underline"
                >
                  {post.role.name}
                </Link>
                ，{formatDate(post.createdAt)} 送出
                {post.workedInRole &&
                  `，標示擔任過這個職稱${post.yearsBand ? `（${formatYearsBand(post.yearsBand)}）` : ''}`}
              </p>
              {post.moderationNote && (
                <div className="mt-4 rounded-[var(--radius)] bg-muted p-4 text-sm leading-relaxed">
                  <p className="font-semibold">審核員說明</p>
                  <p className="mt-1 whitespace-pre-wrap break-words">{post.moderationNote}</p>
                </div>
              )}
              <div className="mt-4 flex justify-end">
                <DeletePost post={post} refreshing={refreshing} onDeleted={handleDeleted} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

interface DeletePostProps {
  post: MyQaPost;
  refreshing: boolean;
  onDeleted: () => void;
}

function DeletePost({ post, refreshing, onDeleted }: DeletePostProps) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);
  const label = QA_KIND_LABEL[post.kind];

  const handleDelete = async () => {
    setError('');
    setDeleting(true);
    try {
      await api.deleteQaPost(post.id);
      setOpen(false);
      onDeleted();
    } catch (cause) {
      setError(readableError(cause));
      setDeleting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        setError('');
      }}
    >
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="text-destructive"
          disabled={deleting || refreshing}
          aria-label={`刪除${label}：${post.body}`}
        >
          <Trash2 /> 刪除
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>刪除這則{label}？</DialogTitle>
          <DialogDescription>
            {post.answersByOthers > 0 && (
              <strong className="text-destructive">
                底下有 {post.answersByOthers} 則別人已公開的回答，會一起刪除。
              </strong>
            )}
            {post.kind === 'QUESTION' && '如果你自己也在底下回答，那則回答會一起刪除。'}
            刪除後無法復原，並會立即從公開頁面消失。
          </DialogDescription>
        </DialogHeader>
        <FormError message={error} />
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">取消</Button>
          </DialogClose>
          <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
            {deleting && <Loader2 className="animate-spin" />} 刪除{label}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
