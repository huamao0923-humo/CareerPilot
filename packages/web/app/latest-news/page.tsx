import type { Metadata } from 'next';
import { Newspaper, Target, Briefcase, Inbox } from 'lucide-react';
import { fetchFromBackend } from '@/lib/api-server';
import PostCard from '@/components/post/PostCard';
import NewsTicker from '@/components/post/NewsTicker';
import { Container } from '@/components/blocks/Container';
import { PageHero } from '@/components/blocks/PageHero';
import { SectionHeader } from '@/components/blocks/SectionHeader';
import { EmptyState } from '@/components/blocks/EmptyState';

export const metadata: Metadata = {
  title: '最新情報',
  description: '最新的面試心得與職場分享，了解全台真實薪資與職場環境',
};

export const revalidate = 60;

interface RawPost {
  id: number;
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

export default async function LatestNewsPage() {
  const [interviews, workShares] = await Promise.all([
    fetchFromBackend<RawPost[]>('/interviews', { next: { revalidate: 60 } }),
    fetchFromBackend<RawPost[]>('/work-shares', { next: { revalidate: 60 } }),
  ]);

  const interviewPosts = (interviews ?? []).slice(0, 6).map((p) => ({ ...p, type: 'INTERVIEW' as const }));
  const workPosts = (workShares ?? []).slice(0, 6).map((p) => ({ ...p, type: 'WORK' as const }));
  const tickerPosts = [...interviewPosts, ...workPosts].slice(0, 12);

  return (
    <main className="min-h-screen">
      <NewsTicker posts={tickerPosts} />

      <PageHero
        variant="inner"
        eyebrow={<><Newspaper className="size-3.5" /> LATEST NEWS</>}
        title={<>最新<span className="text-gradient-brand">職場情報</span></>}
        subtitle="第一手面試心得 × 職場現況揭露"
      />

      <Container className="py-12 space-y-16">
        <Section
          icon={<Target />}
          title="最新面試心得"
          subtitle={`${interviewPosts.length} 篇真實分享`}
          posts={interviewPosts}
        />
        <Section
          icon={<Briefcase />}
          title="最新職場分享"
          subtitle={`${workPosts.length} 篇職人經驗`}
          posts={workPosts}
        />
      </Container>
    </main>
  );
}

function Section({
  icon,
  title,
  subtitle,
  posts,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  posts: Array<Parameters<typeof PostCard>[0]['post']>;
}) {
  return (
    <section>
      <SectionHeader icon={icon} title={title} subtitle={subtitle} />
      {posts.length === 0 ? (
        <EmptyState icon={<Inbox />} title="暫無資料" description="成為第一個分享的人" />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </section>
  );
}
