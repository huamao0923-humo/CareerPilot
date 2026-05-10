import type { Metadata } from 'next';
import { fetchFromBackend } from '@/lib/api-server';
import SalaryRankClient from './SalaryRankClient';
import type { MapDatum } from '@/components/charts/TaiwanMap3D';

export const metadata: Metadata = {
  title: '薪資數據透視',
  description: '產業薪資排行 × 公司分佈散點 × 全台 3D 熱力地圖：用大數據找到真正願意給高薪的伯樂',
};

export const revalidate = 300;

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
  const [industry, scatter, map] = await Promise.all([
    fetchFromBackend<IndustryData[]>('/stats/industry-salary', { next: { revalidate: 300 } }),
    fetchFromBackend<ScatterPoint[]>('/stats/scatter-data', { next: { revalidate: 300 } }),
    fetchFromBackend<MapDatum[]>('/stats/map-data', { next: { revalidate: 600 } }),
  ]);
  return (
    <SalaryRankClient
      initialIndustry={industry ?? []}
      initialScatter={scatter ?? []}
      initialMap={map ?? []}
    />
  );
}
