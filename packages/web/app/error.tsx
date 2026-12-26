'use client';

import { startTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { SITE_NAME } from '@/lib/site';

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter();
  return (
    <div className="reading-panel mx-auto my-12 flex w-[calc(100%-2rem)] max-w-md flex-col items-center text-center md:my-20">
      <title>{`暫時無法載入｜${SITE_NAME}`}</title>
      <h1 className="text-2xl font-bold tracking-tight">現在讀不到資料</h1>
      <p className="mt-3 leading-relaxed text-muted-foreground">
        伺服器暫時沒有回應，這不代表沒有資料。請稍後再試一次。
      </p>
      {error.digest && <p className="mt-2 text-xs text-muted-foreground">錯誤代碼：{error.digest}</p>}
      <Button
        className="mt-6"
        onClick={() =>
          // reset 只重畫前端；要先 refresh 才會重新向伺服器要資料
          startTransition(() => {
            router.refresh();
            reset();
          })
        }
      >
        重新載入
      </Button>
    </div>
  );
}
