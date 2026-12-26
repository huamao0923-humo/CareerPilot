'use client';

import { useEffect, useId, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface ReviewQueueProps<T> {
  items: T[];
  label: string;
  renderRow: (item: T) => React.ReactNode;
  /** 動作成功後呼叫 onDone，畫面上的版本已過期時呼叫 onStale；清單會重新讀取，讀取期間 busy 為 true */
  renderDetail: (
    item: T,
    state: { busy: boolean; onDone: (message: string) => void; onStale: (message: string) => void }
  ) => React.ReactNode;
  empty: React.ReactNode;
}

/** 左邊清單、右邊內容。項目處理完離開清單後，自動停在遞補到同一位置的下一筆。 */
export function ReviewQueue<T extends { id: number }>({
  items,
  label,
  renderRow,
  renderDetail,
  empty,
}: ReviewQueueProps<T>) {
  const router = useRouter();
  const baseId = useId();
  const detail = useRef<HTMLDivElement>(null);
  const focusDetail = useRef(false);
  const [busy, startRefresh] = useTransition();
  const [selection, setSelection] = useState({ id: items[0]?.id, index: 0 });

  const found = items.findIndex((item) => item.id === selection.id);
  const index = found >= 0 ? found : Math.min(selection.index, items.length - 1);
  const selected = items[index];
  const rowId = (item: T) => `${baseId}-${item.id}`;

  const select = (next: number) => setSelection({ id: items[next].id, index: next });

  const refresh = () => {
    setSelection({ id: selected.id, index });
    focusDetail.current = true;
    startRefresh(() => router.refresh());
  };

  const onDone = (message: string) => {
    toast.success(message);
    refresh();
  };

  const onStale = (message: string) => {
    toast.error(message, { duration: 10_000 });
    refresh();
  };

  // 新清單到了才移動焦點；剛按下的按鈕這時可能已經不在
  useEffect(() => {
    if (!focusDetail.current) return;
    focusDetail.current = false;
    detail.current?.focus();
  }, [items]);

  const handleKeyDown = (event: React.KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    const next = step && items[index + step];
    if (!step || !next) return;
    event.preventDefault();
    select(index + step);
    document.getElementById(rowId(next))?.focus();
  };

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[20rem_minmax(0,1fr)]">
      {items.length > 0 && (
        <div className="min-w-0 lg:sticky lg:top-20">
          <ul
            aria-label={label}
            onKeyDown={handleKeyDown}
            className="max-h-64 overflow-y-auto rounded-[var(--radius)] border bg-card lg:max-h-[calc(100dvh-9rem)]"
          >
            {items.map((item, position) => (
              <li key={item.id} className="border-b last:border-0">
                <button
                  id={rowId(item)}
                  type="button"
                  tabIndex={position === index ? 0 : -1}
                  aria-current={position === index ? 'true' : undefined}
                  onClick={() => {
                    select(position);
                    detail.current?.focus();
                  }}
                  className={cn(
                    'block w-full border-l-4 border-transparent px-3 py-2.5 text-left text-sm focus-visible:-outline-offset-2',
                    position === index ? 'border-primary bg-accent' : 'hover:bg-muted'
                  )}
                >
                  {renderRow(item)}
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted-foreground">用上下鍵切換，按 Enter 跳到內容。</p>
        </div>
      )}
      <div
        ref={detail}
        tabIndex={-1}
        role="region"
        aria-label="審核內容"
        aria-busy={busy}
        className={cn('min-w-0 scroll-mt-20', !selected && 'lg:col-span-2')}
      >
        {selected ? renderDetail(selected, { busy, onDone, onStale }) : empty}
      </div>
    </div>
  );
}
