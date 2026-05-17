'use client';

import { useState, useMemo } from 'react';
import { Newspaper, Target, Briefcase, Inbox, Filter, ListPlus } from 'lucide-react';
import PostCard from '@/components/post/PostCard';
import NewsTicker from '@/components/post/NewsTicker';
import { Container } from '@/components/blocks/Container';
import { EmptyState } from '@/components/blocks/EmptyState';
import { Eyebrow } from '@/components/brand/Brand';
import { OrbitRings, StarCompass } from '@/components/brand/icons';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface LatestPost {
  id: number;
  type: 'INTERVIEW' | 'WORK';
  company: { id: number; name: string };
  jobTitle: string;
  city: string;
  salary: number;
  salaryUnit: string;
  bonusAmount?: number;
  yearEndBonusAmount?: number;
  createdAt: string;
  interviewExperience?: string;
  workContent?: string;
}

type Tab = 'ALL' | 'INTERVIEW' | 'WORK';

const PAGE_SIZE = 12;

export default function LatestNewsClient({
  interviews,
  workShares,
}: {
  interviews: LatestPost[];
  workShares: LatestPost[];
}) {
  const [tab, setTab] = useState<Tab>('ALL');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // 全部資料按時間排序
  const all = useMemo(() => {
    return [...interviews, ...workShares].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }, [interviews, workShares]);

  const filtered = useMemo(() => {
    if (tab === 'INTERVIEW') return interviews;
    if (tab === 'WORK') return workShares;
    return all;
  }, [tab, all, interviews, workShares]);

  const visiblePosts = filtered.slice(0, visibleCount);
  const hasMore = filtered.length > visibleCount;

  const tickerPosts = all.slice(0, 12).map((p) => ({
    id: p.id,
    type: p.type,
    company: p.company,
    jobTitle: p.jobTitle,
    city: p.city,
  }));

  const handleTabChange = (next: Tab) => {
    setTab(next);
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <main className="min-h-screen bg-[#F4F7FC]">
      <NewsTicker posts={tickerPosts} />

      <section className="relative hero-bg noise overflow-hidden">
        <OrbitRings tone="#67D6FF" />
        <div aria-hidden className="absolute -right-32 top-1/2 -translate-y-1/2 pointer-events-none">
          <StarCompass size={560} opacity={0.12} />
        </div>
        <div className="relative max-w-[1280px] mx-auto px-5 md:px-8 pt-14 md:pt-20 pb-12 md:pb-16 text-center">
          <Eyebrow icon={<Newspaper className="size-3.5 text-sky2-300" />}>
            <span className="font-tc">LATEST NEWS · 最新情報</span>
          </Eyebrow>
          <h1
            className="font-extrabold mt-6 text-white text-[36px] md:text-[56px]"
            style={{ lineHeight: 1.1, letterSpacing: '-0.02em' }}
          >
            <span className="font-tc">最新 </span>
            <span className="text-gradient-hero font-tc">職場情報</span>
          </h1>
          <p className="font-tc mt-4 mx-auto text-white/70 max-w-[640px] text-base md:text-[17px]">
            第一手面試心得 × 職場現況揭露。
          </p>
        </div>
      </section>

      <Container className="space-y-6 py-10">
        {/* Tab 切換 */}
        <div
          role="tablist"
          aria-label="情報類型"
          className="flex flex-wrap items-center gap-2 rounded-lg border border-border/60 bg-card p-2 shadow-sm"
        >
          <span className="ml-2 inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
            <Filter className="size-3.5" />
            分類
          </span>
          <FilterChip
            active={tab === 'ALL'}
            onClick={() => handleTabChange('ALL')}
            icon={<Newspaper className="size-3.5" />}
            label="全部"
            count={all.length}
          />
          <FilterChip
            active={tab === 'INTERVIEW'}
            onClick={() => handleTabChange('INTERVIEW')}
            icon={<Target className="size-3.5" />}
            label="面試心得"
            count={interviews.length}
            tone="violet"
          />
          <FilterChip
            active={tab === 'WORK'}
            onClick={() => handleTabChange('WORK')}
            icon={<Briefcase className="size-3.5" />}
            label="職場現況"
            count={workShares.length}
            tone="emerald"
          />
          <span className="ml-auto pr-2 text-xs font-medium text-muted-foreground">
            顯示 {Math.min(visibleCount, filtered.length)} / {filtered.length}
          </span>
        </div>

        {/* 列表 */}
        {filtered.length === 0 ? (
          <EmptyState
            icon={<Inbox />}
            title="暫無資料"
            description="成為第一個分享的人，幫助更多人避雷"
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {visiblePosts.map((post) => (
                <PostCard key={`${post.type}-${post.id}`} post={post} />
              ))}
            </div>

            {hasMore && (
              <div className="flex justify-center pt-4">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                  className="gap-2"
                >
                  <ListPlus className="size-4" />
                  載入更多 (剩餘 {filtered.length - visibleCount} 筆)
                </Button>
              </div>
            )}
          </>
        )}
      </Container>
    </main>
  );
}

function FilterChip({
  active,
  onClick,
  icon,
  label,
  count,
  tone,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  count: number;
  tone?: 'violet' | 'emerald';
}) {
  const activeClass =
    tone === 'violet'
      ? 'bg-violet-brand text-white shadow-sm'
      : tone === 'emerald'
        ? 'bg-emerald-brand text-white shadow-sm'
        : 'bg-primary text-primary-foreground shadow-sm';

  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-bold transition-all',
        active ? activeClass : 'text-muted-foreground hover:bg-muted hover:text-foreground',
      )}
    >
      {icon}
      <span>{label}</span>
      <span
        className={cn(
          'inline-flex min-w-6 items-center justify-center rounded-full px-1.5 text-xs tabular-nums',
          active
            ? 'bg-background/20 text-current'
            : 'bg-muted text-muted-foreground',
        )}
      >
        {count}
      </span>
    </button>
  );
}
