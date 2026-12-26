'use client';

import { useEffect, useRef, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { buildHref } from '@/lib/search-params';

interface FilterFormProps {
  /** 送出後前往的頁面路徑，條件會寫進查詢字串 */
  action: string;
  /** 目前網址上的條件，鍵為欄位的 name */
  values: Record<string, string | undefined>;
  submitLabel: string;
  children: React.ReactNode;
  className?: string;
}

/** 列表頁的篩選表單；欄位由頁面以 name 與 defaultValue 提供。 */
export function FilterForm({ action, values, submitLabel, children, className }: FilterFormProps) {
  const router = useRouter();
  const ref = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();

  const previous = useRef(values);
  // 首次載入由 defaultValue 帶入，保留使用者在網頁載入期間做的選擇。
  // 按上一頁或清除條件時，讓欄位與網址一致；不重新掛載，鍵盤焦點才不會跑掉
  useEffect(() => {
    if (previous.current === values) return;
    previous.current = values;
    for (const field of ref.current!.elements) {
      if (field instanceof HTMLInputElement || field instanceof HTMLSelectElement) {
        field.value = values[field.name] ?? '';
      }
    }
  }, [values]);

  return (
    <form
      ref={ref}
      action={action}
      className={`filters ${className ?? ''}`}
      onSubmit={(event) => {
        event.preventDefault();
        const fields = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
        // 結果在表單下方：把表單捲到畫面上緣，手機上才看得到結果
        event.currentTarget.scrollIntoView();
        startTransition(() => router.push(buildHref(action, fields), { scroll: false }));
      }}
    >
      {children}
      <Button type="submit" disabled={pending}>
        {pending && <Loader2 className="animate-spin" />} {submitLabel}
      </Button>
    </form>
  );
}
