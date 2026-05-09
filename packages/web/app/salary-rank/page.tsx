import type { Metadata } from 'next';
import { fetchFromBackend } from '@/lib/api-server';
import SalaryRankClient from './SalaryRankClient';

export const metadata: Metadata = {
  title: '數據透視',
  description: '產業薪資排行 + 公司散佈圖：用大數據找到真正願意給高薪的伯樂',
};

export const revalidate = 300; // 5 分鐘 ISR

interface IndustryData {
  name: string;
  salary: number;
  count: number;
}
interface ScatterPoint {
  name: string;
  shortName?: string;
  companyId: number;
  industry: string;
  x: number;
  y: number;
  z: number;
}

export default async function SalaryRankPage() {
  const [industry, scatter] = await Promise.all([
    fetchFromBackend<IndustryData[]>('/stats/industry-salary', { next: { revalidate: 300 } }),
    fetchFromBackend<ScatterPoint[]>('/stats/scatter-data', { next: { revalidate: 300 } }),
  ]);
  return <SalaryRankClient initialIndustry={industry ?? []} initialScatter={scatter ?? []} />;
}
