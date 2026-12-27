import Link from 'next/link';
import { Users } from 'lucide-react';
import type { Hall } from '@/lib/halls';

interface SampleNoticeProps {
  required: number;
  /** 達標後會顯示的內容，例如「薪資中位數」 */
  subject: string;
  /** 決定分享按鈕連到投稿表單的哪一段 */
  shareFrom: Hall;
}

/** 樣本未達門檻時取代數字；不透露目前幾人、還差幾人。 */
export function SampleNotice({ required, subject, shareFrom }: SampleNoticeProps) {
  return (
    <div className="flex flex-col gap-3 rounded-[var(--radius-lg)] border border-dashed border-input bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex gap-3">
        <Users aria-hidden className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
        <div>
          <p className="font-semibold">人數還不夠，暫時不顯示{subject}</p>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            滿 {required} 位網友投稿才公開，避免從數字認出是誰。
          </p>
        </div>
      </div>
      <Link
        href={`/share?from=${shareFrom}`}
        className="shrink-0 text-sm font-semibold text-primary underline-offset-4 hover:underline"
      >
        {shareFrom === 'salary' ? '分享薪資' : '分享面試經驗'}
      </Link>
    </div>
  );
}
