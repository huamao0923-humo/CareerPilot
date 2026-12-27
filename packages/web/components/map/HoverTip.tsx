'use client';

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface Tip {
  text: string;
  area: string | null;
  x: number;
  y: number;
}

const ActiveArea = createContext<string | null>(null);

/** 圖形和區內文字跟著同一個提示框浮起，原始連結保留在原位。 */
export function MapLift({ area, children }: { area: string; children?: React.ReactNode }) {
  const active = useContext(ActiveArea) === area;
  return (
    <g className={children ? 'map-label' : 'map-face'} data-raised={active}>
      {children ?? <use href={`#${area}`} />}
    </g>
  );
}

/**
 * 圖表的提示框：滑鼠移到或鍵盤聚焦在帶有 data-tip 的圖形時顯示。
 * 事件掛在外層，圖形本身可以維持在伺服器端產生。內容必須在別處也看得到（清單或標籤）。
 * 圖表內容改變時換一個 chartKey：舊的提示會消失；原本聚焦的圖形不見時，焦點留在圖表上。
 */
export function HoverTip({ chartKey, className, children }: { chartKey?: string; className?: string; children: React.ReactNode }) {
  const [tip, setTip] = useState<Tip | null>(null);
  const [shownKey, setShownKey] = useState(chartKey);
  const box = useRef<HTMLDivElement>(null);
  const focused = useRef(false);

  if (shownKey !== chartKey) {
    setShownKey(chartKey);
    setTip(null);
  }

  useEffect(() => {
    if (focused.current && document.activeElement === document.body) box.current?.focus({ preventScroll: true });
  }, [chartKey]);

  const show = (frameBox: HTMLElement, target: EventTarget, point?: { clientX: number; clientY: number }) => {
    const mark = (target as Element).closest('[data-tip]');
    const text = mark?.getAttribute('data-tip');
    if (!mark || !text) return setTip(null);
    const frame = frameBox.getBoundingClientRect();
    const shape = mark.getBoundingClientRect();
    const x = (point?.clientX ?? shape.left + shape.width / 2) - frame.left;
    const y = (point?.clientY ?? shape.top + shape.height / 2) - frame.top;
    // 提示框置中在游標上方，靠邊時往內移，避免超出畫面
    setTip({ text, area: mark.getAttribute('data-area'), x: Math.min(Math.max(x, 80), Math.max(frame.width - 80, 80)), y });
  };

  return (
    <div
      ref={box}
      tabIndex={-1}
      className={cn('relative outline-none', className)}
      onPointerMove={(event) => event.pointerType === 'mouse' && show(event.currentTarget, event.target, event)}
      onPointerLeave={() => setTip(null)}
      onFocus={(event) => {
        focused.current = true;
        if (event.target.matches(':focus-visible')) show(event.currentTarget, event.target);
      }}
      onBlur={() => {
        focused.current = false;
        setTip(null);
      }}
    >
      <ActiveArea.Provider value={tip?.area ?? null}>{children}</ActiveArea.Provider>
      {tip && (
        <div
          aria-hidden
          className="chart-tip pointer-events-none absolute z-10 w-max max-w-60 -translate-x-1/2 -translate-y-[calc(100%+12px)] rounded-[var(--radius-sm)] bg-brand-navy px-3 py-2 text-xs font-semibold whitespace-pre-line text-white shadow-lift"
          style={{ left: tip.x, top: tip.y }}
        >
          {tip.text}
        </div>
      )}
    </div>
  );
}
