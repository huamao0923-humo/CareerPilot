'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pause, Play } from 'lucide-react';

const PAUSE_KEY = 'careerpilot.heroPaused';

export function HeroMotion({ children }: { children: ReactNode }) {
  const hero = useRef<HTMLElement>(null);
  const [paused, setPaused] = useState(true);

  useEffect(() => {
    try {
      setPaused(localStorage.getItem(PAUSE_KEY) === 'true');
    } catch {
      setPaused(false);
    }
  }, []);

  useEffect(() => {
    const root = hero.current;
    if (!root || paused) return;

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let frame = 0;
    const reset = () => {
      cancelAnimationFrame(frame);
      root.style.removeProperty('--drift-x');
    };
    const move = ({ clientX, pointerType }: PointerEvent) => {
      if (!finePointer.matches || pointerType !== 'mouse') return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = root.getBoundingClientRect();
        root.style.setProperty('--drift-x', `${((clientX - box.left) / box.width - 0.5) * 32}px`);
      });
    };

    const observer = new IntersectionObserver(([entry]) => {
      root.toggleAttribute('data-offscreen', !entry.isIntersecting);
      if (!entry.isIntersecting) reset();
    });
    observer.observe(root);
    root.addEventListener('pointermove', move);
    root.addEventListener('pointerleave', reset);
    return () => {
      observer.disconnect();
      root.removeEventListener('pointermove', move);
      root.removeEventListener('pointerleave', reset);
      reset();
    };
  }, [paused]);

  const toggle = () => {
    setPaused(!paused);
    try {
      localStorage.setItem(PAUSE_KEY, String(!paused));
    } catch {
      // 不能使用瀏覽器儲存空間時，仍可控制本頁動畫。
    }
  };
  const label = paused ? '播放首頁動畫' : '暫停首頁動畫';
  return (
    <section ref={hero} className="pilot-hero" data-paused={paused} aria-labelledby="home-title">
      {children}
      <button className="motion-control" type="button" onClick={toggle} aria-label={label} title={label}>
        {paused ? <Play aria-hidden /> : <Pause aria-hidden />}
      </button>
    </section>
  );
}
