import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { Container } from '@/components/blocks/Container';
import { Button } from '@/components/ui/button';
import { RECORDS_HREF } from '@/lib/profile';

export const metadata: Metadata = { title: '已送出審核' };

const STEPS = [
  { title: '人工審核', body: '審核員會逐篇看過。通過前不會公開，也不會計入統計；審核時間不固定。' },
  { title: '查看結果', body: '審核狀態會顯示在個人頁面。沒有通過時，那裡也會寫出原因。' },
  {
    title: '公開',
    body: '通過後，其他人就能看到你的分享。在個人頁面可以刪除投稿，也可以查看你的全文閱讀期限。',
  },
];

export default function ShareDonePage() {
  return (
    <Container size="content" className="py-12 md:py-20">
      <div className="reading-panel mx-auto max-w-2xl">
        <CheckCircle2 aria-hidden className="size-10 text-success" />
        <h1 className="mt-4 text-2xl font-bold tracking-tight md:text-3xl">已送出，等待審核</h1>
        <p className="mt-3 leading-relaxed text-muted-foreground">謝謝你的分享。接下來會這樣進行：</p>
        <ol className="mt-6 space-y-5">
          {STEPS.map(({ title, body }, index) => (
            <li key={title} className="flex gap-4">
              <span
                aria-hidden
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-bold text-accent-foreground"
              >
                {index + 1}
              </span>
              <div>
                <h2 className="font-semibold">{title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{body}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild>
            <Link href={RECORDS_HREF}>查看我的投稿</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/interview">瀏覽面試心得</Link>
          </Button>
        </div>
      </div>
    </Container>
  );
}
