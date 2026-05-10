import type { Metadata } from 'next';
import { fetchFromBackend } from '@/lib/api-server';
import LatestNewsClient, { type LatestPost } from './LatestNewsClient';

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

  const interviewPosts: LatestPost[] = (interviews ?? []).map((p) => ({
    ...p,
    type: 'INTERVIEW',
  }));
  const workPosts: LatestPost[] = (workShares ?? []).map((p) => ({
    ...p,
    type: 'WORK',
  }));

  return <LatestNewsClient interviews={interviewPosts} workShares={workPosts} />;
}
