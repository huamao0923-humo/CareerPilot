import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { fetchFromBackend } from '@/lib/api-server';
import PostDetailContent from '@/components/post/PostDetailContent';

interface InterviewPost {
  id: number;
  company: { id: number; name: string };
  jobTitle?: string;
  [key: string]: unknown;
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const post = await fetchFromBackend<InterviewPost>(`/interviews/${id}`, { next: { revalidate: 3600 } });
  if (!post) return { title: '找不到面試心得' };
  return {
    title: `${post.company.name} ${post.jobTitle ?? ''} 面試心得`,
    description: `${post.company.name} - ${post.jobTitle ?? '職位'} 的真實面試經驗分享`,
  };
}

export default async function InterviewDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await fetchFromBackend<InterviewPost>(`/interviews/${id}`, { next: { revalidate: 3600 } });
  if (!post) notFound();
  return <PostDetailContent post={post as Parameters<typeof PostDetailContent>[0]['post']} type="INTERVIEW" />;
}
