import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { fetchFromBackend } from '@/lib/api-server';
import PostDetailContent from '@/components/post/PostDetailContent';

interface WorkSharePost {
  id: number;
  company: { id: number; name: string };
  jobTitle?: string;
  [key: string]: unknown;
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const post = await fetchFromBackend<WorkSharePost>(`/work-shares/${id}`, { next: { revalidate: 3600 } });
  if (!post) return { title: '找不到職場分享' };
  return {
    title: `${post.company.name} ${post.jobTitle ?? ''} 職場分享`,
    description: `${post.company.name} - ${post.jobTitle ?? '職位'} 的真實職場經驗分享`,
  };
}

export default async function WorkShareDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await fetchFromBackend<WorkSharePost>(`/work-shares/${id}`, { next: { revalidate: 3600 } });
  if (!post) notFound();
  return <PostDetailContent post={post as Parameters<typeof PostDetailContent>[0]['post']} type="WORK" />;
}
