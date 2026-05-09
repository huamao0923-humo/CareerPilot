'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { MessagesSquare, Target, Briefcase, ArrowUpRight } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/blocks/EmptyState';
import { formatSalary, truncateContent } from '@/lib/salary';

interface CompanyPostItem {
  id: number;
  type: 'INTERVIEW' | 'WORK';
  jobTitle?: string;
  city?: string;
  department?: string;
  salary: number;
  salaryUnit: string;
  bonusAmount?: number;
  yearEndBonusAmount?: number;
  createdAt: string;
  interviewExperience?: string;
  workContent?: string;
  user?: { nickname: string };
}

export default function CompanyPostList({
  interviews,
  workShares,
}: {
  interviews: CompanyPostItem[];
  workShares: CompanyPostItem[];
}) {
  const [tab, setTab] = useState<'ALL' | 'INTERVIEW' | 'WORK'>('ALL');

  const sortedInterviews = useMemo(
    () => interviews.map((p) => ({ ...p, type: 'INTERVIEW' as const })),
    [interviews]
  );
  const sortedWorks = useMemo(
    () => workShares.map((p) => ({ ...p, type: 'WORK' as const })),
    [workShares]
  );

  const list = useMemo(() => {
    let arr: CompanyPostItem[] = [];
    if (tab === 'ALL') arr = [...sortedInterviews, ...sortedWorks];
    else if (tab === 'INTERVIEW') arr = sortedInterviews;
    else arr = sortedWorks;
    return arr.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [tab, sortedInterviews, sortedWorks]);

  return (
    <section className="rounded-[var(--radius-lg)] border border-border/60 bg-card p-6">
      <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h3 className="flex items-center gap-2 text-lg font-bold text-foreground">
          <MessagesSquare className="size-5 text-primary" />
          真實評論
        </h3>
        <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
          <TabsList>
            <TabsTrigger value="ALL">
              全部 <span className="ml-1 text-xs opacity-70">{interviews.length + workShares.length}</span>
            </TabsTrigger>
            <TabsTrigger value="INTERVIEW">
              <Target className="size-3.5" /> 面試 <span className="ml-1 text-xs opacity-70">{interviews.length}</span>
            </TabsTrigger>
            <TabsTrigger value="WORK">
              <Briefcase className="size-3.5" /> 職場 <span className="ml-1 text-xs opacity-70">{workShares.length}</span>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {list.length === 0 ? (
        <EmptyState
          variant="plain"
          icon={<MessagesSquare />}
          title="暫無評論"
          description="成為第一位分享心得的人"
        />
      ) : (
        <div className="space-y-3">
          {list.map((post) => {
            const href = post.type === 'INTERVIEW' ? `/interviews/${post.id}` : `/work-shares/${post.id}`;
            const isInt = post.type === 'INTERVIEW';
            const Icon = isInt ? Target : Briefcase;
            const content = isInt ? post.interviewExperience : post.workContent;
            const salary = formatSalary(
              post.salary,
              post.salaryUnit,
              post.bonusAmount,
              post.yearEndBonusAmount
            );
            const date = new Date(post.createdAt).toLocaleDateString('zh-TW');

            return (
              <Link
                key={`${post.type}-${post.id}`}
                href={href}
                className="group block rounded-[var(--radius-md)] border border-border/60 bg-card p-4 transition-all hover:border-primary/30 hover:bg-primary/5"
              >
                <div className="mb-2 flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant={isInt ? 'primary' : 'emerald'} className="gap-1">
                      <Icon className="size-3" />
                      {isInt ? '面試' : '職場'}
                    </Badge>
                    <span className="text-sm font-bold text-foreground">
                      {post.jobTitle || '未填'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">{date}</span>
                    <ArrowUpRight className="size-3 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
                  </div>
                </div>
                {content && (
                  <p className="mb-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {truncateContent(content, 120)}
                  </p>
                )}
                <div className="text-xs text-muted-foreground">
                  {salary.label}：
                  <span className="font-bold text-emerald-brand">{salary.main}</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
