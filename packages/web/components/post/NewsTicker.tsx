'use client';

import Link from 'next/link';
import { Radio, Target, Briefcase } from 'lucide-react';

interface TickerPost {
  id: number;
  type: 'INTERVIEW' | 'WORK';
  company: { name: string };
  jobTitle: string;
  city?: string;
}

export default function NewsTicker({ posts }: { posts: TickerPost[] }) {
  if (posts.length === 0) return null;
  const doubled = [...posts, ...posts];

  return (
    <div className="relative overflow-hidden border-b border-border/40 bg-foreground py-3 text-background">
      <div className="pointer-events-none absolute left-0 top-0 z-10 flex h-full items-center gap-1.5 bg-foreground/95 pl-4 pr-6 text-xs font-bold uppercase tracking-widest text-coral">
        <span className="relative flex size-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-coral opacity-75" />
          <span className="relative inline-flex size-2 rounded-full bg-coral" />
        </span>
        <Radio className="size-3" />
        LIVE
      </div>

      <div className="flex w-max gap-10 pl-32 animate-marquee">
        {doubled.map((p, i) => {
          const href = p.type === 'INTERVIEW' ? `/interviews/${p.id}` : `/work-shares/${p.id}`;
          const Icon = p.type === 'INTERVIEW' ? Target : Briefcase;
          const accent = p.type === 'INTERVIEW' ? 'text-violet-brand' : 'text-emerald-brand';
          return (
            <Link
              key={`${p.id}-${i}`}
              href={href}
              className="flex shrink-0 items-center gap-2 transition-colors hover:text-amber-brand"
            >
              <Icon className={`size-3.5 ${accent}`} />
              <span className="text-sm font-bold">{p.company.name}</span>
              <span className="text-sm font-medium text-background/70">· {p.jobTitle}</span>
              {p.city && <span className="text-xs text-background/50">({p.city})</span>}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
