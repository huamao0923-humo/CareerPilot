'use client';

import { useState } from 'react';
import { Loader2, Search } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ComboboxProps<T>
  extends Omit<React.ComponentProps<'input'>, 'value' | 'onChange' | 'onSelect' | 'size' | 'id'> {
  id: string;
  query: string;
  onQueryChange: (query: string) => void;
  items: T[];
  getKey: (item: T) => string | number;
  renderItem: (item: T) => React.ReactNode;
  onSelect: (item: T) => void;
  /** 沒有選項時顯示的說明；未提供則不展開 */
  emptyMessage?: React.ReactNode;
  loading?: boolean;
  inputSize?: 'default' | 'lg';
}

/** 依 WAI-ARIA combobox 樣式：焦點留在輸入框，上下鍵移動、Enter 選取、Esc 關閉。 */
export function Combobox<T>({
  id,
  query,
  onQueryChange,
  items,
  getKey,
  renderItem,
  onSelect,
  emptyMessage,
  loading,
  inputSize = 'default',
  className,
  ...inputProps
}: ComboboxProps<T>) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const listId = `${id}-list`;
  const optionId = (index: number) => `${id}-option-${index}`;
  const showList = open && items.length > 0;
  const showMessage = open && items.length === 0 && !!emptyMessage;

  const close = () => {
    setOpen(false);
    setActive(-1);
  };

  const select = (item: T) => {
    onSelect(item);
    close();
  };

  const move = (index: number) => {
    setOpen(true);
    if (items.length === 0) return;
    const next = (index + items.length) % items.length;
    setActive(next);
    document.getElementById(optionId(next))?.scrollIntoView({ block: 'nearest' });
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    // 注音等輸入法選字時的方向鍵與 Enter 不是給清單用的
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      move(active + 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      move(active < 0 ? items.length - 1 : active - 1);
    } else if (event.key === 'Enter' && showList && items[active] !== undefined) {
      event.preventDefault();
      select(items[active]);
    } else if (event.key === 'Escape' && open) {
      event.preventDefault();
      close();
    }
  };

  return (
    <div className={cn('relative', className)}>
      <Search
        aria-hidden
        className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <input
        {...inputProps}
        id={id}
        type="text"
        role="combobox"
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={showList}
        aria-controls={showList ? listId : undefined}
        aria-activedescendant={showList && active >= 0 ? optionId(active) : undefined}
        value={query}
        onChange={(event) => {
          onQueryChange(event.target.value);
          setActive(-1);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onBlur={close}
        onKeyDown={handleKeyDown}
        className={cn(
          'w-full rounded-[var(--radius)] border border-input bg-card pl-10 text-base text-foreground transition-colors placeholder:text-muted-foreground',
          'focus-visible:outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30',
          'aria-invalid:border-destructive aria-invalid:ring-destructive/20',
          loading ? 'pr-10' : 'pr-3',
          inputSize === 'lg' ? 'h-12' : 'h-11 md:text-sm'
        )}
      />
      {loading && (
        <Loader2
          aria-hidden
          className="absolute right-3.5 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted-foreground"
        />
      )}

      {showList && (
        <ul
          id={listId}
          role="listbox"
          // 可捲動的清單會被瀏覽器排進 Tab 順序，焦點移入時清單關閉，焦點就掉了
          tabIndex={-1}
          aria-label={inputProps['aria-label'] ?? '搜尋結果'}
          // 避免點選項時輸入框先失焦，清單就關掉了
          onMouseDown={(event) => event.preventDefault()}
          className="absolute z-40 mt-1.5 max-h-72 w-full overflow-y-auto rounded-[var(--radius-md)] border bg-popover p-1 text-left text-popover-foreground shadow-lg"
        >
          {items.map((item, index) => (
            <li
              key={getKey(item)}
              id={optionId(index)}
              role="option"
              aria-selected={index === active}
              onMouseMove={() => setActive(index)}
              onClick={() => select(item)}
              className={cn(
                'cursor-pointer rounded-[var(--radius-sm)] px-3 py-2.5 text-sm',
                index === active && 'bg-accent text-accent-foreground'
              )}
            >
              {renderItem(item)}
            </li>
          ))}
        </ul>
      )}
      <div role="status">
        {showMessage && (
          <div
            onMouseDown={(event) => event.preventDefault()}
            className="absolute z-40 mt-1.5 w-full rounded-[var(--radius-md)] border bg-popover px-4 py-3 text-left text-sm text-muted-foreground shadow-lg"
          >
            {emptyMessage}
          </div>
        )}
      </div>
    </div>
  );
}
