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

    const finePointer = window.matchMedia(
      '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
    );
    const shield = root.querySelector('.orbit-shield');
    const trails = root.querySelectorAll('.orbit-trail');
    let frame = 0;
    const speed = (near: boolean) => {
      if (near === root.hasAttribute('data-near')) return;
      root.toggleAttribute('data-near', near);
      trails.forEach((trail) =>
        trail.getAnimations().forEach((animation) => animation.updatePlaybackRate(near ? 1.65 : 1))
      );
    };
    const reset = () => {
      cancelAnimationFrame(frame);
      speed(false);
      for (const key of ['--drift-x', '--tilt-x', '--tilt-y', '--shine-x', '--shine-y']) root.style.removeProperty(key);
    };
    const move = ({ clientX, clientY, pointerType }: PointerEvent) => {
      if (!finePointer.matches || pointerType !== 'mouse') return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = root.getBoundingClientRect();
        if (!shield || !box.width || !box.height) return;
        const bounds = shield.getBoundingClientRect();
        const x = (clientX - box.left) / box.width - 0.5;
        const y = (clientY - box.top) / box.height - 0.5;
        root.style.setProperty('--tilt-x', `${-y * 12}deg`);
        root.style.setProperty('--tilt-y', `${x * 16}deg`);
        root.style.setProperty('--shine-x', `${x * 360}px`);
        root.style.setProperty('--shine-y', `${y * 400}px`);
        speed(
          Math.hypot(clientX - bounds.left - bounds.width / 2, clientY - bounds.top - bounds.height / 2) <
            bounds.width * 0.42
        );
        root.style.setProperty('--drift-x', `${x * 32}px`);
      });
    };

    const observer = new IntersectionObserver(([entry]) => {
      root.toggleAttribute('data-offscreen', !entry.isIntersecting);
      if (!entry.isIntersecting) reset();
    });
    observer.observe(root);
    finePointer.addEventListener('change', reset);
    root.addEventListener('pointermove', move);
    root.addEventListener('pointerleave', reset);
    return () => {
      observer.disconnect();
      finePointer.removeEventListener('change', reset);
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
