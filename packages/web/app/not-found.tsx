import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = { title: '找不到頁面' };

export default function NotFound() {
  return (
    <div className="reading-panel mx-auto my-12 flex w-[calc(100%-2rem)] max-w-md flex-col items-center text-center md:my-20">
      <p className="text-sm font-semibold tabular-nums text-muted-foreground">404</p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight">找不到這個頁面</h1>
      <p className="mt-3 leading-relaxed text-muted-foreground">
        內容可能已被移除，或是網址有誤。可以改從公司搜尋開始。
      </p>
      <div className="mt-6 flex gap-2">
        <Button asChild>
          <Link href="/companies">搜尋公司</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/">回首頁</Link>
        </Button>
      </div>
    </div>
  );
}
