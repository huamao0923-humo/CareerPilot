'use client';

import Link from 'next/link';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { ArrowUpRight, Eye, X } from 'lucide-react';
import type { CompanyListItem } from '@careerpilot/shared';
import { companyHref } from '@/lib/halls';
import { formatChangePct, formatWan } from '@/lib/format';

export function CompanyPreview({ company, children }: { company: CompanyListItem; children: ReactNode }) {
  const { id, name, shortName, official, interviewCount } = company;
  const [open, setOpen] = useState(false);
  const [above, setAbove] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const row = useRef<HTMLLIElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useId();

  const show = () => {
    const bounds = row.current?.getBoundingClientRect();
    setAbove(!!bounds && window.innerHeight - bounds.bottom < 280 && bounds.top > 320);
    setOpen(true);
  };
  const close = () => {
    clearTimeout(timer.current);
    setOpen(false);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!row.current?.contains(event.target as Node)) close();
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (row.current?.contains(document.activeElement)) toggle.current?.focus();
      close();
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return (
    <li
      ref={row}
      className="company-row relative flex flex-col gap-3 p-5 sm:flex-row sm:items-center"
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse' && window.matchMedia('(min-width: 768px)').matches) {
          timer.current = setTimeout(show, 350);
        }
      }}
      onPointerLeave={() => {
        clearTimeout(timer.current);
        if (!row.current?.contains(document.activeElement)) close();
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) close();
      }}
    >
      {children}
      <button
        ref={toggle}
        type="button"
        className="preview-button"
        aria-expanded={open}
        aria-controls={open ? panel : undefined}
        aria-label={`${open ? '關閉' : '預覽'}${shortName ?? name}情報`}
        onClick={() => {
          clearTimeout(timer.current);
          if (open) close();
          else show();
        }}
      >
        {open ? <X size={16} /> : <Eye size={16} />} {open ? '收合' : '預覽'}
      </button>
      {open && (
        <section id={panel} className="preview-panel" data-above={above} aria-label={`${name}情報`}>
          <h4 className="font-bold text-heading">{name}</h4>
          {official ? (
            <>
              <p className="my-2 text-xs text-muted-foreground">{official.year} 年非主管全時員工年薪</p>
              <dl className="grid grid-cols-2 gap-3 rounded-xl bg-background p-3 text-sm tabular-nums">
                {(
                  [
                    ['中位數', official.medianAnnual],
                    ['平均數', official.averageAnnual],
                  ] as const
                ).map(([title, amount]) => (
                  <div key={title}>
                    <dt>{title}</dt>
                    <dd className="mt-1 font-bold text-primary">{amount == null ? '未公布' : formatWan(amount)}</dd>
                  </div>
                ))}
              </dl>
              {official.medianChangePct != null && (
                <p className="mt-2 text-sm">
                  中位數較上年 <strong>{formatChangePct(official.medianChangePct)}</strong>
                </p>
              )}
            </>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">尚無政府公開薪資。</p>
          )}
          <div className="mt-4 flex flex-wrap justify-between gap-3 border-t pt-3 text-sm font-semibold text-primary">
            <Link href={companyHref(id, 'interview')} prefetch={false}>
              面試心得（{interviewCount}）
            </Link>
            <Link href={companyHref(id, 'salary')} prefetch={false} className="flex items-center">
              查看薪資 <ArrowUpRight size={16} />
            </Link>
          </div>
        </section>
      )}
    </li>
  );
}
